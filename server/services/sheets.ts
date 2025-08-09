import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

interface GoogleSheetsConfig {
  leadsSheetId: string;
  tasksSheetId: string;
  prSheetId: string;
  serviceAccountKey: string;
}

class GoogleSheetsService {
  private config: GoogleSheetsConfig | null = null;
  private serviceAccountAuth: JWT | null = null;

  constructor() {
    this.initializeConfig();
  }

  private initializeConfig() {
    try {
      const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64;
      if (!serviceAccountKey) {
        console.warn('⚠️ Google Sheets service account key not found');
        return;
      }

      // Decode base64 service account key
      const decodedKey = Buffer.from(serviceAccountKey, 'base64').toString('utf-8');
      const keyData = JSON.parse(decodedKey);

      this.serviceAccountAuth = new JWT({
        email: keyData.client_email,
        key: keyData.private_key,
        scopes: ['https://www.googleapis.com/auth/spreadsheets']
      });

      this.config = {
        leadsSheetId: process.env.GOOGLE_SHEETS_LEADS_ID || '',
        tasksSheetId: process.env.GOOGLE_SHEETS_TASKS_ID || '',
        prSheetId: process.env.GOOGLE_SHEETS_PR_ID || '',
        serviceAccountKey: decodedKey
      };

      console.log('✅ Google Sheets service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Google Sheets service:', error);
    }
  }

  private async getSpreadsheet(sheetId: string): Promise<GoogleSpreadsheet | null> {
    if (!this.serviceAccountAuth || !sheetId) {
      console.warn('Google Sheets not configured');
      return null;
    }

    try {
      const doc = new GoogleSpreadsheet(sheetId, this.serviceAccountAuth);
      await doc.loadInfo();
      return doc;
    } catch (error) {
      console.error(`Failed to load spreadsheet ${sheetId}:`, error);
      return null;
    }
  }

  // Leads management
  async getLeads(): Promise<any[]> {
    if (!this.config?.leadsSheetId) return [];

    try {
      const doc = await this.getSpreadsheet(this.config.leadsSheetId);
      if (!doc) return [];

      const sheet = doc.sheetsByIndex[0];
      const rows = await sheet.getRows();
      
      return rows.map(row => ({
        id: row.get('ID') || row.rowNumber,
        clientName: row.get('Client Name') || '',
        email: row.get('Email') || '',
        phone: row.get('Phone') || '',
        budget: parseFloat(row.get('Budget')) || 0,
        stage: row.get('Stage') || 'New',
        followUpDate: row.get('Follow Up Date') || null,
        notes: row.get('Notes') || '',
        createdAt: row.get('Created At') || new Date().toISOString(),
        planner: row.get('Assigned Planner') || ''
      }));
    } catch (error) {
      console.error('Error fetching leads from Google Sheets:', error);
      return [];
    }
  }

  async addLead(leadData: any): Promise<boolean> {
    if (!this.config?.leadsSheetId) return false;

    try {
      const doc = await this.getSpreadsheet(this.config.leadsSheetId);
      if (!doc) return false;

      const sheet = doc.sheetsByIndex[0];
      
      await sheet.addRow({
        'ID': leadData.id || `lead_${Date.now()}`,
        'Client Name': leadData.clientName || '',
        'Email': leadData.email || '',
        'Phone': leadData.phone || '',
        'Budget': leadData.budget || 0,
        'Stage': leadData.stage || 'New',
        'Follow Up Date': leadData.followUpDate || '',
        'Notes': leadData.notes || '',
        'Created At': new Date().toISOString(),
        'Assigned Planner': leadData.planner || ''
      });

      console.log(`📊 Lead added to Google Sheets: ${leadData.clientName}`);
      return true;
    } catch (error) {
      console.error('Error adding lead to Google Sheets:', error);
      return false;
    }
  }

  // Tasks management
  async getTasks(): Promise<any[]> {
    if (!this.config?.tasksSheetId) return [];

    try {
      const doc = await this.getSpreadsheet(this.config.tasksSheetId);
      if (!doc) return [];

      const sheet = doc.sheetsByIndex[0];
      const rows = await sheet.getRows();
      
      return rows.map(row => ({
        id: row.get('ID') || row.rowNumber,
        title: row.get('Task Title') || '',
        description: row.get('Description') || '',
        assignee: row.get('Assignee') || '',
        status: row.get('Status') || 'pending',
        priority: row.get('Priority') || 'medium',
        dueDate: row.get('Due Date') || null,
        createdAt: row.get('Created At') || new Date().toISOString(),
        completedAt: row.get('Completed At') || null,
        weddingId: row.get('Wedding ID') || null
      }));
    } catch (error) {
      console.error('Error fetching tasks from Google Sheets:', error);
      return [];
    }
  }

  async addTask(taskData: any): Promise<boolean> {
    if (!this.config?.tasksSheetId) return false;

    try {
      const doc = await this.getSpreadsheet(this.config.tasksSheetId);
      if (!doc) return false;

      const sheet = doc.sheetsByIndex[0];
      
      await sheet.addRow({
        'ID': taskData.id || `task_${Date.now()}`,
        'Task Title': taskData.title || '',
        'Description': taskData.description || '',
        'Assignee': taskData.assignee || '',
        'Status': taskData.status || 'pending',
        'Priority': taskData.priority || 'medium',
        'Due Date': taskData.dueDate || '',
        'Created At': new Date().toISOString(),
        'Completed At': taskData.status === 'completed' ? new Date().toISOString() : '',
        'Wedding ID': taskData.weddingId || ''
      });

      console.log(`📋 Task added to Google Sheets: ${taskData.title}`);
      return true;
    } catch (error) {
      console.error('Error adding task to Google Sheets:', error);
      return false;
    }
  }

  async updateTaskStatus(taskId: string, status: string): Promise<boolean> {
    if (!this.config?.tasksSheetId) return false;

    try {
      const doc = await this.getSpreadsheet(this.config.tasksSheetId);
      if (!doc) return false;

      const sheet = doc.sheetsByIndex[0];
      const rows = await sheet.getRows();
      
      const taskRow = rows.find(row => row.get('ID') === taskId);
      if (taskRow) {
        taskRow.set('Status', status);
        if (status === 'completed') {
          taskRow.set('Completed At', new Date().toISOString());
        }
        await taskRow.save();
        
        console.log(`📋 Task status updated in Google Sheets: ${taskId} → ${status}`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error updating task status in Google Sheets:', error);
      return false;
    }
  }

  // PR and Marketing log
  async logPRActivity(activity: any): Promise<boolean> {
    if (!this.config?.prSheetId) return false;

    try {
      const doc = await this.getSpreadsheet(this.config.prSheetId);
      if (!doc) return false;

      const sheet = doc.sheetsByIndex[0];
      
      await sheet.addRow({
        'Date': new Date().toISOString(),
        'Activity Type': activity.type || '',
        'Platform': activity.platform || '',
        'Content': activity.content || '',
        'Engagement': activity.engagement || 0,
        'Reach': activity.reach || 0,
        'Notes': activity.notes || '',
        'Status': activity.status || 'active',
        'Campaign': activity.campaign || ''
      });

      console.log(`📢 PR activity logged to Google Sheets: ${activity.type}`);
      return true;
    } catch (error) {
      console.error('Error logging PR activity to Google Sheets:', error);
      return false;
    }
  }

  // Guest management
  async addGuest(guestData: any): Promise<boolean> {
    if (!this.config?.leadsSheetId) return false; // Using leads sheet for simplicity

    try {
      const doc = await this.getSpreadsheet(this.config.leadsSheetId);
      if (!doc) return false;

      // Try to find a "Guests" sheet, otherwise use a separate tab
      let guestSheet = doc.sheetsByTitle['Guests'];
      if (!guestSheet) {
        guestSheet = doc.sheetsByIndex[1] || doc.sheetsByIndex[0]; // Fallback
      }
      
      await guestSheet.addRow({
        'Name': guestData.name || '',
        'Email': guestData.email || '',
        'Phone': guestData.phone || '',
        'RSVP Status': guestData.rsvpStatus || 'pending',
        'Dietary Preferences': guestData.dietaryPreferences || '',
        'Guest Count': guestData.guestCount || 1,
        'Table Assignment': guestData.tableAssignment || '',
        'Wedding ID': guestData.weddingId || '',
        'Added At': new Date().toISOString()
      });

      console.log(`👥 Guest added to Google Sheets: ${guestData.name}`);
      return true;
    } catch (error) {
      console.error('Error adding guest to Google Sheets:', error);
      return false;
    }
  }

  // Sync methods for real-time updates
  async syncWithCRM(): Promise<{ leads: any[], tasks: any[] }> {
    const [leads, tasks] = await Promise.all([
      this.getLeads(),
      this.getTasks()
    ]);

    return { leads, tasks };
  }

  isConfigured(): boolean {
    return !!(this.config && this.serviceAccountAuth);
  }

  getStatus() {
    return {
      configured: this.isConfigured(),
      hasAuth: !!this.serviceAccountAuth,
      sheetIds: {
        leads: this.config?.leadsSheetId || 'not set',
        tasks: this.config?.tasksSheetId || 'not set',
        pr: this.config?.prSheetId || 'not set'
      }
    };
  }
}

export const googleSheetsService = new GoogleSheetsService();
export { GoogleSheetsService };