import { google } from 'googleapis';
import { JWT } from 'google-auth-library';
import dayjs from 'dayjs';

interface CalendarEvent {
  id?: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attendees?: string[];
}

class GoogleCalendarService {
  private auth: JWT | null = null;
  private calendar: any = null;
  private calendarId: string;

  constructor() {
    this.calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
    this.initializeAuth();
  }

  private initializeAuth() {
    try {
      const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64;
      if (!serviceAccountKey) {
        console.warn('⚠️ Google Calendar service account key not found');
        return;
      }

      const decodedKey = Buffer.from(serviceAccountKey, 'base64').toString('utf-8');
      const keyData = JSON.parse(decodedKey);

      this.auth = new JWT({
        email: keyData.client_email,
        key: keyData.private_key,
        scopes: ['https://www.googleapis.com/auth/calendar']
      });

      this.calendar = google.calendar({ version: 'v3', auth: this.auth });
      console.log('✅ Google Calendar service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Google Calendar service:', error);
    }
  }

  async createEvent(eventData: CalendarEvent): Promise<string | null> {
    if (!this.calendar) return null;

    try {
      const event = {
        summary: eventData.title,
        description: eventData.description,
        location: eventData.location,
        start: {
          dateTime: eventData.startTime.toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        end: {
          dateTime: eventData.endTime.toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        attendees: eventData.attendees?.map(email => ({ email })),
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 30 }       // 30 minutes before
          ]
        }
      };

      const response = await this.calendar.events.insert({
        calendarId: this.calendarId,
        resource: event
      });

      console.log(`📅 Calendar event created: ${eventData.title}`);
      return response.data.id;
    } catch (error) {
      console.error('Error creating calendar event:', error);
      return null;
    }
  }

  async listTodayEvents(): Promise<CalendarEvent[]> {
    if (!this.calendar) return [];

    try {
      const today = dayjs().startOf('day');
      const tomorrow = today.add(1, 'day');

      const response = await this.calendar.events.list({
        calendarId: this.calendarId,
        timeMin: today.toISOString(),
        timeMax: tomorrow.toISOString(),
        singleEvents: true,
        orderBy: 'startTime'
      });

      return response.data.items?.map((event: any) => ({
        id: event.id,
        title: event.summary,
        description: event.description,
        startTime: new Date(event.start.dateTime || event.start.date),
        endTime: new Date(event.end.dateTime || event.end.date),
        location: event.location,
        attendees: event.attendees?.map((a: any) => a.email) || []
      })) || [];
    } catch (error) {
      console.error('Error fetching today\'s events:', error);
      return [];
    }
  }

  async listUpcomingEvents(days: number = 7): Promise<CalendarEvent[]> {
    if (!this.calendar) return [];

    try {
      const now = dayjs();
      const future = now.add(days, 'days');

      const response = await this.calendar.events.list({
        calendarId: this.calendarId,
        timeMin: now.toISOString(),
        timeMax: future.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: 20
      });

      return response.data.items?.map((event: any) => ({
        id: event.id,
        title: event.summary,
        description: event.description,
        startTime: new Date(event.start.dateTime || event.start.date),
        endTime: new Date(event.end.dateTime || event.end.date),
        location: event.location,
        attendees: event.attendees?.map((a: any) => a.email) || []
      })) || [];
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      return [];
    }
  }

  async createReminder(title: string, reminderTime: Date, description?: string): Promise<string | null> {
    const eventData: CalendarEvent = {
      title: `REMINDER: ${title}`,
      description: description || 'Created via PSPL Telegram bot',
      startTime: reminderTime,
      endTime: dayjs(reminderTime).add(15, 'minutes').toDate()
    };

    return this.createEvent(eventData);
  }

  async upsertTaskReminder(taskId: string, taskTitle: string, dueDate: Date): Promise<string | null> {
    // Check if reminder already exists (in a real implementation, you'd store this mapping)
    const reminderTitle = `Task Due: ${taskTitle}`;
    const reminderTime = dayjs(dueDate).subtract(1, 'hour').toDate(); // 1 hour before due

    return this.createReminder(reminderTitle, reminderTime, `Task ID: ${taskId}\nDue: ${dayjs(dueDate).format('MMM DD, YYYY h:mm A')}`);
  }

  async createWeddingSchedule(weddingData: any): Promise<string[]> {
    if (!this.calendar) return [];

    const eventIds: string[] = [];
    const baseDate = dayjs(weddingData.startDate);

    // Day 1 Events
    const day1Events = [
      { title: 'Haldi Ceremony', start: 14, duration: 2 },
      { title: 'Mehendi Artists Arrival', start: 16, duration: 2 },
      { title: 'Cocktail Reception', start: 18, duration: 2 },
      { title: 'Sangeet Night', start: 20, duration: 3 }
    ];

    // Day 2 Events
    const day2Events = [
      { title: 'Bride & Groom Preparation', start: 6, duration: 4 },
      { title: 'Baraat Arrival', start: 10, duration: 1 },
      { title: 'Wedding Ceremony', start: 11, duration: 2 },
      { title: 'Lunch Reception', start: 13, duration: 2 },
      { title: 'Grand Reception Dinner', start: 19, duration: 3 }
    ];

    try {
      // Create Day 1 events
      for (const event of day1Events) {
        const startTime = baseDate.hour(event.start).minute(0).toDate();
        const endTime = baseDate.hour(event.start + event.duration).minute(0).toDate();
        
        const eventId = await this.createEvent({
          title: `${weddingData.brideName} & ${weddingData.groomName} - ${event.title}`,
          startTime,
          endTime,
          location: weddingData.venue || 'Royal Heritage Palace, Udaipur',
          description: `Wedding celebration for ${weddingData.brideName} & ${weddingData.groomName}`
        });
        
        if (eventId) eventIds.push(eventId);
      }

      // Create Day 2 events
      const day2 = baseDate.add(1, 'day');
      for (const event of day2Events) {
        const startTime = day2.hour(event.start).minute(0).toDate();
        const endTime = day2.hour(event.start + event.duration).minute(0).toDate();
        
        const eventId = await this.createEvent({
          title: `${weddingData.brideName} & ${weddingData.groomName} - ${event.title}`,
          startTime,
          endTime,
          location: weddingData.venue || 'Royal Heritage Palace, Udaipur',
          description: `Wedding celebration for ${weddingData.brideName} & ${weddingData.groomName}`
        });
        
        if (eventId) eventIds.push(eventId);
      }

      console.log(`📅 Wedding schedule created: ${eventIds.length} events`);
      return eventIds;
    } catch (error) {
      console.error('Error creating wedding schedule:', error);
      return [];
    }
  }

  async getTodayAgenda(): Promise<string> {
    const events = await this.listTodayEvents();
    
    if (events.length === 0) {
      return '📅 No events scheduled for today';
    }

    const agenda = events.map(event => 
      `• ${dayjs(event.startTime).format('h:mm A')} - ${event.title}${event.location ? ` @ ${event.location}` : ''}`
    ).join('\n');

    return `📅 *Today's Schedule*\n\n${agenda}`;
  }

  isConfigured(): boolean {
    return !!(this.auth && this.calendar);
  }

  getStatus() {
    return {
      configured: this.isConfigured(),
      hasAuth: !!this.auth,
      calendarId: this.calendarId,
      scopes: this.auth?.scopes || []
    };
  }
}

export const googleCalendarService = new GoogleCalendarService();
export { GoogleCalendarService };