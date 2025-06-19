import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';

export class TelegramService {
  private bot: TelegramBot | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeBot();
  }

  private initializeBot() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      console.log('Telegram bot token not provided. Telegram functionality will be disabled.');
      return;
    }

    try {
      this.bot = new TelegramBot(token, { polling: false });
      this.isInitialized = true;
      console.log('Telegram bot initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Telegram bot:', error);
    }
  }

  async sendMessage(chatId: string, message: string): Promise<{ success: boolean; messageId?: number; error?: string }> {
    if (!this.bot || !this.isInitialized) {
      return { success: false, error: 'Telegram bot not initialized' };
    }

    try {
      const result = await this.bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
      return { success: true, messageId: result.message_id };
    } catch (error) {
      console.error('Failed to send Telegram message:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  async sendWeddingReminder(weddingId: number, messageType: 'save_date' | 'reminder' | 'confirmation' | 'update', customMessage?: string): Promise<{ sent: number; failed: number }> {
    const guests = await storage.getGuestsByWedding(weddingId);
    const wedding = await storage.getWedding(weddingId);
    
    if (!wedding) {
      throw new Error('Wedding not found');
    }

    let sent = 0;
    let failed = 0;

    for (const guest of guests) {
      // In a real implementation, guests would have telegram chat IDs
      // For demo purposes, we'll simulate with phone numbers
      const chatId = guest.phone?.replace(/\D/g, '') || `demo_${guest.id}`;
      
      const message = customMessage || this.generateMessage(messageType, guest.name, wedding);
      
      const result = await this.sendMessage(chatId, message);
      
      if (result.success) {
        sent++;
        // Log message in database
        await this.logMessage(weddingId, guest.id, message, messageType, 'sent', chatId);
      } else {
        failed++;
        await this.logMessage(weddingId, guest.id, message, messageType, 'failed', chatId);
      }
    }

    return { sent, failed };
  }

  private generateMessage(type: string, guestName: string, wedding: any): string {
    const templates = {
      save_date: `🌸 Dear ${guestName},\n\nYou're invited to ${wedding.groomName} & ${wedding.brideName}'s destination wedding!\n\n📅 Dates: ${wedding.startDate} - ${wedding.endDate}\n📍 Venue: ${wedding.venue}\n\nSave the dates! Formal invitation to follow.\n\n💐 Nuptial AI Orchestrator`,
      
      reminder: `🔔 Reminder: ${guestName}\n\n${wedding.groomName} & ${wedding.brideName}'s wedding is approaching!\n\n📅 ${wedding.startDate} - ${wedding.endDate}\n📍 ${wedding.venue}\n\nPlease confirm your attendance if you haven't already.\n\n💐 Nuptial AI Team`,
      
      confirmation: `✅ Thank you ${guestName}!\n\nYour attendance is confirmed for ${wedding.groomName} & ${wedding.brideName}'s wedding.\n\nWe'll send you detailed schedules soon.\n\n💐 Nuptial AI Team`,
      
      update: `📢 Wedding Update: ${guestName}\n\nThere's an important update regarding ${wedding.groomName} & ${wedding.brideName}'s wedding.\n\nPlease check your dashboard for details.\n\n💐 Nuptial AI Team`
    };

    return templates[type as keyof typeof templates] || `Hello ${guestName}, you have a wedding update!`;
  }

  private async logMessage(weddingId: number, guestId: number, message: string, messageType: string, status: string, chatId: string) {
    // In a real implementation, this would save to telegramMessages table
    console.log(`Telegram message logged: ${status} - ${messageType} to ${chatId}`);
  }

  async getMessageTemplates(): Promise<any[]> {
    // Return predefined templates for the UI
    return [
      {
        id: 1,
        name: 'Save the Date',
        messageType: 'save_date',
        template: '🌸 Dear {guest_name}, You\'re invited to {groom_name} & {bride_name}\'s destination wedding! 📅 {wedding_dates} 📍 {venue}',
        variables: ['guest_name', 'groom_name', 'bride_name', 'wedding_dates', 'venue'],
        isActive: true
      },
      {
        id: 2,
        name: 'RSVP Reminder',
        messageType: 'reminder',
        template: '🔔 Reminder: {guest_name}, please confirm your attendance for {groom_name} & {bride_name}\'s wedding.',
        variables: ['guest_name', 'groom_name', 'bride_name'],
        isActive: true
      },
      {
        id: 3,
        name: 'Confirmation',
        messageType: 'confirmation',
        template: '✅ Thank you {guest_name}! Your attendance is confirmed.',
        variables: ['guest_name'],
        isActive: true
      }
    ];
  }
}

export const telegramService = new TelegramService();