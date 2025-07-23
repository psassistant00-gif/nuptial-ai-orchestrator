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
      console.log('📱 Telegram message (bot not configured):', message);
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

  // Enhanced business reporting methods
  async sendDailyDigest(chatId: string, digestData: any): Promise<{ success: boolean; error?: string }> {
    const message = `
🎉 <b>PSPL Wedding Planning - Daily Digest</b>
📅 ${new Date().toLocaleDateString()}

📊 <b>Business Metrics:</b>
• New Leads: ${digestData.newLeads || 0}
• Revenue Today: ₹${(digestData.revenue || 0).toLocaleString()}
• Pending Tasks: ${digestData.pendingTasks || 0}
• Security Alerts: ${digestData.redFlags || 0}

👥 <b>Active Leads:</b>
${digestData.activeLeads?.map(lead => 
  `• ${lead.clientName} - ₹${(lead.budgetEstimate/100000).toFixed(1)}L (${lead.probability}%)`
).join('\n') || 'No active leads'}

${digestData.coldLeads?.length > 0 ? `
❄️ <b>Cold Leads Requiring Attention:</b>
${digestData.coldLeads.map(lead => 
  `• ${lead.clientName} - ${lead.daysSinceUpdate} days inactive`
).join('\n')}
` : ''}

🚀 <b>Quick Actions:</b>
<a href="${process.env.APP_URL || 'https://your-domain.replit.app'}">View Dashboard</a>

<i>Nuptial AI Orchestrator - Luxury Wedding Planning</i>
    `;

    return this.sendMessage(chatId, message);
  }

  async sendColdLeadAlert(chatId: string, lead: any): Promise<{ success: boolean; error?: string }> {
    const message = `
❄️ <b>COLD LEAD ALERT</b>

<b>Client:</b> ${lead.clientName}
<b>Budget:</b> ₹${(lead.budgetEstimate/100000).toFixed(1)}L
<b>Stage:</b> ${lead.currentStage}
<b>Days Inactive:</b> ${lead.daysSinceUpdate}
<b>Probability:</b> ${lead.probability}%

⚡ <b>Action Required:</b>
• Schedule follow-up call
• Send proposal update
• Review budget alignment

<a href="${process.env.APP_URL}/leads">View Lead Details</a>

<i>PSPL Wedding CRM Alert System</i>
    `;

    return this.sendMessage(chatId, message);
  }

  async sendSecurityAlert(chatId: string, alertData: any): Promise<{ success: boolean; error?: string }> {
    const message = `
🚨 <b>SECURITY ALERT</b>

<b>Type:</b> ${alertData.type}
<b>Severity:</b> ${alertData.severity}
<b>User:</b> ${alertData.user || 'Unknown'}
<b>Time:</b> ${new Date().toLocaleString()}

<b>Details:</b> ${alertData.description}

${alertData.actionRequired ? '⚠️ <b>Immediate Action Required</b>' : ''}

<a href="${process.env.APP_URL}/admin-security">Security Dashboard</a>

<i>PSPL Security Monitoring System</i>
    `;

    return this.sendMessage(chatId, message);
  }

  async sendClientOnboardingNotification(chatId: string, clientData: any): Promise<{ success: boolean; error?: string }> {
    const message = `
💫 <b>NEW CLIENT ONBOARDED</b>

<b>Client:</b> ${clientData.clientName}
<b>Wedding Date:</b> ${clientData.weddingDate}
<b>Budget:</b> ₹${(clientData.budget/100000).toFixed(1)}L
<b>Planner:</b> ${clientData.plannerName}

<b>Portal Access:</b>
• OTP Generated: ${clientData.otp}
• Email Sent: ✅
• Portal URL: /client-portal

<b>Next Steps:</b>
• Schedule welcome call
• Upload initial documents
• Confirm timeline

<a href="${process.env.APP_URL}/client-portal">View Client Dashboard</a>

<i>PSPL Client Success Team</i>
    `;

    return this.sendMessage(chatId, message);
  }

  async sendWeeklyReport(chatId: string, reportData: any): Promise<{ success: boolean; error?: string }> {
    const message = `
📈 <b>PSPL WEEKLY BUSINESS REPORT</b>
📅 Week of ${reportData.weekStart} - ${reportData.weekEnd}

💰 <b>Financial Summary:</b>
• Total Revenue: ₹${(reportData.totalRevenue || 0).toLocaleString()}
• New Bookings: ${reportData.newBookings || 0}
• Pipeline Value: ₹${(reportData.pipelineValue || 0).toLocaleString()}
• Profit Margin: ${reportData.profitMargin || 0}%

🎯 <b>Lead Performance:</b>
• New Leads: ${reportData.newLeads || 0}
• Conversion Rate: ${reportData.conversionRate || 0}%
• Average Deal Size: ₹${(reportData.avgDealSize || 0).toLocaleString()}

👥 <b>Team Highlights:</b>
• Active Weddings: ${reportData.activeWeddings || 0}
• Client Satisfaction: ${reportData.satisfaction || 0}/5
• Tasks Completed: ${reportData.tasksCompleted || 0}

🔥 <b>Top Performers:</b>
${reportData.topPerformers?.map(p => `• ${p.name}: ${p.metric}`).join('\n') || 'No data available'}

<a href="${process.env.APP_URL}/analytics">View Full Analytics</a>

<i>PSPL Leadership Dashboard</i>
    `;

    return this.sendMessage(chatId, message);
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