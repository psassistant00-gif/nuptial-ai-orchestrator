// @ts-nocheck
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import type { DatabaseStorage } from './database';
import type { InsertLead, InsertTask } from '@shared/schema';

// PSPL Sheets Configuration - Based on user's actual sheet mapping
export const PSPL_SHEETS = {
  CLIENT_SHEET_ID: '1lSwueQo8PR7yzi5tf81-_rStaY6ceKnrg0an0yvBCcM',
  PROJECT_SHEET_ID: '1Fg0LsQLElf48klFBgLPNdDY_UdscWfse',
  CLIENT_TAB: 'Clients',
  PROJECT_TAB: 'Projects',
  
  // Column mappings based on PSPL_Sheet_Mapping_1753344272288.md
  CLIENT_COLUMNS: {
    'Client Name': 'clientName',
    'Function Count': 'functionCount', 
    'City': 'city',
    'Lead Source': 'source',
    'Client Number': 'contactNumber',
    'Coordinator Assigned': 'assignedPlanner',
    'Status': 'currentStage',
    'Conversion Probability': 'expectedValue'
  },
  
  PROJECT_COLUMNS: {
    'Client Name': 'clientName',
    'Event Dates': 'timeline',
    'Venue': 'venue', 
    'Task / Deliverable': 'title',
    'Team Assigned': 'assignedTo',
    'Status': 'status',
    'Due Date': 'dueDate'
  }
};

export class PSPLSheetsIntegration {
  private serviceAccount: any = null;
  private storage: DatabaseStorage;
  
  constructor(storage: DatabaseStorage) {
    this.storage = storage;
    
    try {
      const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
      if (credentials) {
        this.serviceAccount = JSON.parse(credentials);
      }
    } catch (error) {
      console.log('PSPL Sheets integration: Service account not configured');
    }
  }

  async isConfigured(): Promise<boolean> {
    return !!this.serviceAccount;
  }

  private async initializeSheet(spreadsheetId: string): Promise<GoogleSpreadsheet | null> {
    try {
      if (!this.serviceAccount) {
        throw new Error('Service account not configured');
      }

      const serviceAccountAuth = new JWT({
        email: this.serviceAccount.client_email,
        key: this.serviceAccount.private_key,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      const doc = new GoogleSpreadsheet(spreadsheetId, serviceAccountAuth);
      await doc.loadInfo();
      
      console.log(`Connected to PSPL Sheet: ${doc.title}`);
      return doc;
    } catch (error) {
      console.error('Failed to initialize PSPL Sheet:', error);
      return null;
    }
  }

  async syncClientsFromSheet(): Promise<{ success: boolean; count: number; errors: string[] }> {
    const result = { success: false, count: 0, errors: [] as string[] };
    
    try {
      const doc = await this.initializeSheet(PSPL_SHEETS.CLIENT_SHEET_ID);
      if (!doc) {
        result.errors.push('Failed to connect to Client Sheet');
        return result;
      }

      const sheet = doc.sheetsByTitle[PSPL_SHEETS.CLIENT_TAB];
      if (!sheet) {
        result.errors.push(`Sheet "${PSPL_SHEETS.CLIENT_TAB}" not found`);
        return result;
      }

      const rows = await sheet.getRows();
      
      for (const row of rows) {
        try {
          // Map Google Sheets row to Lead format
          const leadData: InsertLead = {
            clientName: row.get('Client Name') || '',
            contactPhone: row.get('Client Number') || '',
            source: row.get('Lead Source') || 'google_sheets',
            currentStage: this.mapStatus(row.get('Status') || 'New'),
            assignedPlanner: row.get('Coordinator Assigned') || '',
            expectedValue: this.parseConversionProbability(row.get('Conversion Probability')),
            notes: `Imported from PSPL Client Sheet - Functions: ${row.get('Function Count')}, City: ${row.get('City')}`
          };

          // Only create if client name exists
          if (leadData.clientName.trim()) {
            await this.storage.createLead(leadData);
            result.count++;
          }
        } catch (error: any) {
          result.errors.push(`Error processing row: ${error?.message || 'Unknown error'}`);
        }
      }

      result.success = true;
      console.log(`PSPL Client Sync: ${result.count} leads imported`);
      
    } catch (error: any) {
      result.errors.push(`Client sync failed: ${error?.message || 'Unknown error'}`);
    }

    return result;
  }

  async syncProjectsFromSheet(): Promise<{ success: boolean; count: number; errors: string[] }> {
    const result = { success: false, count: 0, errors: [] as string[] };
    
    try {
      const doc = await this.initializeSheet(PSPL_SHEETS.PROJECT_SHEET_ID);
      if (!doc) {
        result.errors.push('Failed to connect to Project Sheet');
        return result;
      }

      const sheet = doc.sheetsByTitle[PSPL_SHEETS.PROJECT_TAB];
      if (!sheet) {
        result.errors.push(`Sheet "${PSPL_SHEETS.PROJECT_TAB}" not found`);
        return result;
      }

      const rows = await sheet.getRows();
      
      for (const row of rows) {
        try {
          const taskData: InsertTask = {
            title: row.get('Task / Deliverable') || '',
            description: `${row.get('Client Name')} - ${row.get('Venue')} | Timeline: ${row.get('Event Dates')} | PSPL Project: ${row.get('Client Name')} | Venue: ${row.get('Venue')}`,
            assignedTo: 1, // Default to admin user - would need proper user lookup
            status: this.mapTaskStatus(row.get('Status') || 'pending'),
            priority: this.mapPriority(row.get('Status')),
            dueDate: this.parseDate(row.get('Due Date')).toISOString(),
            weddingId: 1 // Default wedding - would need client lookup for proper mapping
          };

          if (taskData.title.trim()) {
            await this.storage.createTask(taskData);
            result.count++;
          }
        } catch (error: any) {
          result.errors.push(`Error processing project row: ${error?.message || 'Unknown error'}`);
        }
      }

      result.success = true;
      console.log(`PSPL Project Sync: ${result.count} tasks imported`);
      
    } catch (error: any) {
      result.errors.push(`Project sync failed: ${error?.message || 'Unknown error'}`);
    }

    return result;
  }

  async performFullSync(): Promise<{ clients: any; projects: any }> {
    console.log('Starting PSPL Full Sync...');
    
    const clients = await this.syncClientsFromSheet();
    const projects = await this.syncProjectsFromSheet();
    
    console.log('PSPL Full Sync Complete:', { 
      clientsImported: clients.count, 
      projectsImported: projects.count 
    });
    
    return { clients, projects };
  }

  // Helper mapping functions
  private mapStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'Hot': 'Proposal Sent',
      'Warm': 'Call Booked', 
      'Cold': 'Follow-Up',
      'Won': 'Won',
      'Lost': 'Lost'
    };
    return statusMap[status] || 'New';
  }

  private mapTaskStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'Complete': 'completed',
      'In Progress': 'in_progress',
      'Pending': 'pending',
      'Overdue': 'overdue'
    };
    return statusMap[status] || 'pending';
  }

  private mapPriority(status: string): string {
    if (status?.toLowerCase().includes('overdue')) return 'high';
    if (status?.toLowerCase().includes('urgent')) return 'high';
    return 'medium';
  }

  private parseConversionProbability(value: string): number {
    if (!value) return 50000; // Default $50k
    const num = parseInt(value.replace(/[^\d]/g, ''));
    return isNaN(num) ? 50000 : num;
  }

  private parseDate(dateStr: string): Date {
    if (!dateStr) return new Date();
    try {
      return new Date(dateStr);
    } catch {
      return new Date();
    }
  }

  // Generate daily update based on Sol template
  async generateSolDailyUpdate(): Promise<string> {
    try {
      const leads = await this.storage.getLeads();
      const tasks = await this.storage.getTasks();
      
      const hotLeads = leads.filter(l => l.currentStage === 'Proposal Sent' || l.currentStage === 'Call Booked');
      const overdueTasks = tasks.filter(t => t.status === 'overdue' || (t.dueDate && new Date(t.dueDate) < new Date()));
      
      return `🧘 Good Morning, P.S. — Here's your empire status.

📌 Active Clients: ${leads.filter(l => l.currentStage === 'Won').length}
🔥 Hot Leads: ${hotLeads.length} (${hotLeads.slice(0, 3).map(l => l.clientName).join(', ')})
🎯 Today's Tasks:
${overdueTasks.slice(0, 3).map(t => `- ${t.title} (Owner: ${t.assignedTo})`).join('\n')}

📂 Client Activity:
- ${leads.length} total leads in pipeline
- ${tasks.filter(t => t.status === 'completed').length}/${tasks.length} tasks complete

🌕 Moon in ${this.getMoonPhase()} – ${this.getMoonGuidance()}

Affirmation: "My systems carry the sacred weight of excellence."

Have a beautiful execution day. —Sol`;
    } catch (error: any) {
      return `Sol Daily Update temporarily unavailable. Error: ${error?.message || 'Unknown error'}`;
    }
  }

  private getMoonPhase(): string {
    const phases = ['Rohini', 'Pushya', 'Ashwini', 'Bharani', 'Kritika'];
    return phases[Math.floor(Math.random() * phases.length)];
  }

  private getMoonGuidance(): string {
    const guidance = [
      'best day for design reviews',
      'perfect time for client calls', 
      'ideal for financial planning',
      'excellent for vendor negotiations',
      'powerful day for manifesting bookings'
    ];
    return guidance[Math.floor(Math.random() * guidance.length)];
  }
}