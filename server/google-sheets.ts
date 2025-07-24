import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

export class GoogleSheetsService {
  private doc: GoogleSpreadsheet | null = null;
  private serviceAccount: any = null;
  
  constructor() {
    // Initialize with service account credentials if available
    try {
      const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
      if (credentials) {
        this.serviceAccount = JSON.parse(credentials);
      }
    } catch (error) {
      console.log('Google Sheets service account not configured. Manual integration mode enabled.');
    }
  }

  async initializeSheet(spreadsheetId: string): Promise<boolean> {
    try {
      if (!this.serviceAccount) {
        console.log('Google Sheets requires service account credentials');
        return false;
      }

      const serviceAccountAuth = new JWT({
        email: this.serviceAccount.client_email,
        key: this.serviceAccount.private_key,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      this.doc = new GoogleSpreadsheet(spreadsheetId, serviceAccountAuth);
      await this.doc.loadInfo();
      
      console.log(`Connected to Google Sheet: ${this.doc.title}`);
      return true;
    } catch (error) {
      console.error('Failed to initialize Google Sheets:', error);
      return false;
    }
  }

  async syncGuestsFromSheet(sheetName: string = 'Guests'): Promise<any[]> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      const rows = await sheet.getRows();
      const guests = rows.map(row => ({
        name: row.get('Name') || '',
        email: row.get('Email') || '',
        phone: row.get('Phone') || '',
        category: row.get('Category') || 'friend',
        rsvpStatus: row.get('RSVP Status') || 'pending',
        dietaryRequirements: row.get('Dietary Requirements') || '',
        familySize: parseInt(row.get('Family Size') || '1'),
        accommodation: row.get('Accommodation') || 'not_required',
        weddingId: parseInt(row.get('Wedding ID') || '1')
      }));

      console.log(`Synced ${guests.length} guests from Google Sheets`);
      return guests;
    } catch (error) {
      console.error('Failed to sync guests from Google Sheets:', error);
      return [];
    }
  }

  async syncTasksFromSheet(sheetName: string = 'Tasks'): Promise<any[]> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      const rows = await sheet.getRows();
      const tasks = rows.map(row => ({
        title: row.get('Title') || '',
        description: row.get('Description') || '',
        assignedTo: row.get('Assigned To') || '',
        priority: row.get('Priority') || 'medium',
        status: row.get('Status') || 'pending',
        dueDate: row.get('Due Date') || '',
        category: row.get('Category') || '',
        weddingId: parseInt(row.get('Wedding ID') || '1')
      }));

      console.log(`Synced ${tasks.length} tasks from Google Sheets`);
      return tasks;
    } catch (error) {
      console.error('Failed to sync tasks from Google Sheets:', error);
      return [];
    }
  }

  async syncVendorsFromSheet(sheetName: string = 'Vendors'): Promise<any[]> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      const rows = await sheet.getRows();
      const vendors = rows.map(row => ({
        name: row.get('Name') || '',
        category: row.get('Category') || '',
        contact: row.get('Contact') || '',
        phone: row.get('Phone') || '',
        rating: parseFloat(row.get('Rating') || '0'),
        priceRange: row.get('Price Range') || 'mid-range',
        location: row.get('Location') || '',
        services: (row.get('Services') || '').split(',').map((s: string) => s.trim()),
        status: row.get('Status') || 'pending',
        notes: row.get('Notes') || ''
      }));

      console.log(`Synced ${vendors.length} vendors from Google Sheets`);
      return vendors;
    } catch (error) {
      console.error('Failed to sync vendors from Google Sheets:', error);
      return [];
    }
  }

  async writeGuestsToSheet(guests: any[], sheetName: string = 'Guests'): Promise<boolean> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      // Clear existing data
      await sheet.clear();
      
      // Set headers
      await sheet.setHeaderRow([
        'Name', 'Email', 'Phone', 'Category', 'RSVP Status', 
        'Dietary Requirements', 'Family Size', 'Accommodation', 'Wedding ID'
      ]);

      // Add guest data
      const rows = guests.map(guest => ({
        Name: guest.name,
        Email: guest.email,
        Phone: guest.phone,
        Category: guest.category,
        'RSVP Status': guest.rsvpStatus,
        'Dietary Requirements': guest.dietaryRequirements,
        'Family Size': guest.familySize,
        Accommodation: guest.accommodation,
        'Wedding ID': guest.weddingId
      }));

      await sheet.addRows(rows);
      console.log(`Updated ${guests.length} guests in Google Sheets`);
      return true;
    } catch (error) {
      console.error('Failed to write guests to Google Sheets:', error);
      return false;
    }
  }

  async writeTasksToSheet(tasks: any[], sheetName: string = 'Tasks'): Promise<boolean> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      // Clear existing data
      await sheet.clear();
      
      // Set headers
      await sheet.setHeaderRow([
        'Title', 'Description', 'Assigned To', 'Priority', 'Status', 
        'Due Date', 'Category', 'Wedding ID'
      ]);

      // Add task data
      const rows = tasks.map(task => ({
        Title: task.title,
        Description: task.description,
        'Assigned To': task.assignedTo,
        Priority: task.priority,
        Status: task.status,
        'Due Date': task.dueDate,
        Category: task.category,
        'Wedding ID': task.weddingId
      }));

      await sheet.addRows(rows);
      console.log(`Updated ${tasks.length} tasks in Google Sheets`);
      return true;
    } catch (error) {
      console.error('Failed to write tasks to Google Sheets:', error);
      return false;
    }
  }

  async writeVendorsToSheet(vendors: any[], sheetName: string = 'Vendors'): Promise<boolean> {
    if (!this.doc) {
      throw new Error('Google Sheets not initialized');
    }

    try {
      const sheet = this.doc.sheetsByTitle[sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`);
      }

      // Clear existing data
      await sheet.clear();
      
      // Set headers
      await sheet.setHeaderRow([
        'Name', 'Category', 'Contact', 'Phone', 'Rating', 
        'Price Range', 'Location', 'Services', 'Status', 'Notes'
      ]);

      // Add vendor data
      const rows = vendors.map(vendor => ({
        Name: vendor.name,
        Category: vendor.category,
        Contact: vendor.contact,
        Phone: vendor.phone,
        Rating: vendor.rating,
        'Price Range': vendor.priceRange,
        Location: vendor.location,
        Services: Array.isArray(vendor.services) ? vendor.services.join(', ') : vendor.services,
        Status: vendor.status,
        Notes: vendor.notes
      }));

      await sheet.addRows(rows);
      console.log(`Updated ${vendors.length} vendors in Google Sheets`);
      return true;
    } catch (error) {
      console.error('Failed to write vendors to Google Sheets:', error);
      return false;
    }
  }

  // Bidirectional sync - read from sheets and update local storage
  async performBidirectionalSync(storage: any): Promise<{
    guests: number;
    tasks: number;
    vendors: number;
  }> {
    const syncResults = { guests: 0, tasks: 0, vendors: 0 };

    try {
      // Sync guests
      const sheetGuests = await this.syncGuestsFromSheet();
      for (const guest of sheetGuests) {
        await storage.createGuest(guest);
        syncResults.guests++;
      }

      // Sync tasks
      const sheetTasks = await this.syncTasksFromSheet();
      for (const task of sheetTasks) {
        await storage.createTask(task);
        syncResults.tasks++;
      }

      // Sync vendors
      const sheetVendors = await this.syncVendorsFromSheet();
      for (const vendor of sheetVendors) {
        await storage.createVendor(vendor);
        syncResults.vendors++;
      }

      console.log('Bidirectional sync completed:', syncResults);
      return syncResults;
    } catch (error) {
      console.error('Bidirectional sync failed:', error);
      return syncResults;
    }
  }
}

// Export singleton instance
export const googleSheetsService = new GoogleSheetsService();