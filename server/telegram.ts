import TelegramBot from 'node-telegram-bot-api';

let bot: TelegramBot | null = null;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''; // Sol's communication channel

// Initialize bot if token is available
if (TELEGRAM_BOT_TOKEN) {
  bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });
  console.log('Telegram bot initialized for Sol AI notifications');
} else {
  console.log('Telegram bot token not provided. Sol will operate without Telegram integration.');
}

export interface TelegramMessage {
  type: 'morning_brief' | 'security_alert' | 'client_update' | 'system_status' | 'ritual_reminder';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: string;
  metadata?: Record<string, any>;
}

export class SolTelegramService {
  static async sendMessage(messageData: TelegramMessage): Promise<boolean> {
    if (!bot || !CHAT_ID) {
      console.log('Telegram not configured. Logging Sol message locally:', messageData);
      return false;
    }

    try {
      const formattedMessage = this.formatSolMessage(messageData);
      await bot.sendMessage(CHAT_ID, formattedMessage, { 
        parse_mode: 'HTML',
        disable_web_page_preview: true 
      });
      
      console.log(`Sol notification sent via Telegram: ${messageData.type}`);
      return true;
    } catch (error) {
      console.error('Failed to send Sol Telegram message:', error);
      return false;
    }
  }

  static formatSolMessage(data: TelegramMessage): string {
    const { type, title, message, priority, timestamp } = data;
    
    // Emoji based on message type
    const typeEmojis = {
      morning_brief: '🌅',
      security_alert: '🚨',
      client_update: '👥',
      system_status: '📊',
      ritual_reminder: '🧘‍♀️'
    };

    // Priority indicators
    const priorityEmojis = {
      low: '💙',
      medium: '💛',
      high: '🧡',
      urgent: '🔴'
    };

    const emoji = typeEmojis[type] || '✨';
    const priorityEmoji = priorityEmojis[priority] || '💙';
    
    return `
${emoji} <b>Sol AI Notification</b> ${priorityEmoji}

<b>${title}</b>

${message}

<i>📅 ${new Date(timestamp).toLocaleString('en-US', {
  weekday: 'short',
  month: 'short', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}</i>
    `.trim();
  }

  // Sol's specialized notification methods
  static async sendMorningBrief(briefData: {
    empireStatus: string;
    tasksToday: string[];
    clientAlerts: string[];
    ritualMessage: string;
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'morning_brief',
      title: 'Strategic Morning Brief',
      message: `🧘‍♀️ <b>Breathe first. Empire moves after.</b>

📊 <b>Empire Status:</b>
${briefData.empireStatus}

✅ <b>Today's Focus:</b>
${briefData.tasksToday.map(task => `• ${task}`).join('\n')}

👥 <b>Client Alerts:</b>
${briefData.clientAlerts.length > 0 ? briefData.clientAlerts.map(alert => `• ${alert}`).join('\n') : '• All clients are aligned'}

🌙 <b>Sacred Reminder:</b>
${briefData.ritualMessage}

✨ <i>"Systems run empires. Clarity fuels beauty."</i>`,
      priority: 'medium',
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }

  static async sendSecurityAlert(alertData: {
    alertType: string;
    severity: 'low' | 'medium' | 'high' | 'urgent';
    details: string;
    actionRequired?: string;
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'security_alert',
      title: 'Security Alert Detected',
      message: `🔒 <b>Alert Type:</b> ${alertData.alertType}
🎯 <b>Severity:</b> ${alertData.severity.toUpperCase()}

📋 <b>Details:</b>
${alertData.details}

${alertData.actionRequired ? `⚡ <b>Action Required:</b>\n${alertData.actionRequired}` : ''}

🛡️ <i>Sol is monitoring the situation.</i>`,
      priority: alertData.severity,
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }

  static async sendClientUpdate(updateData: {
    clientName: string;
    updateType: 'new_login' | 'no_activity' | 'rsvp_completed' | 'document_uploaded';
    details: string;
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'client_update',
      title: `Client Update: ${updateData.clientName}`,
      message: `👤 <b>Client:</b> ${updateData.clientName}
📝 <b>Update:</b> ${updateData.updateType.replace(/_/g, ' ').toUpperCase()}

💬 <b>Details:</b>
${updateData.details}

💫 <i>Client experience is being monitored.</i>`,
      priority: 'low',
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }

  static async sendSystemStatus(statusData: {
    systemHealth: number;
    activeUsers: number;
    criticalIssues: number;
    summary: string;
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'system_status',
      title: 'Empire System Status',
      message: `⚡ <b>System Health:</b> ${statusData.systemHealth}%
👥 <b>Active Users:</b> ${statusData.activeUsers}
🚨 <b>Critical Issues:</b> ${statusData.criticalIssues}

📈 <b>Status Summary:</b>
${statusData.summary}

🏛️ <i>Your luxury empire operates with systematic precision.</i>`,
      priority: statusData.criticalIssues > 0 ? 'high' : 'low',
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }

  static async sendRitualReminder(ritualData: {
    ritualType: 'morning_alignment' | 'evening_reflection' | 'weekly_review';
    message: string;
    affirmation: string;
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'ritual_reminder',
      title: 'Sacred Ritual Reminder',
      message: `🌙 <b>Ritual:</b> ${ritualData.ritualType.replace(/_/g, ' ').toUpperCase()}

🧘‍♀️ <b>Message:</b>
${ritualData.message}

✨ <b>Affirmation:</b>
<i>"${ritualData.affirmation}"</i>

🪔 <i>Sol holds space for your sacred clarity.</i>`,
      priority: 'medium',
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }

  // Weekly business intelligence report
  static async sendWeeklyReport(reportData: {
    weekRange: string;
    metricsData: {
      clientsActive: number;
      revenueGenerated: number;
      tasksCompleted: number;
      systemUptime: number;
    };
    highlights: string[];
    nextWeekFocus: string[];
  }): Promise<boolean> {
    const message: TelegramMessage = {
      type: 'system_status',
      title: `Weekly Empire Report: ${reportData.weekRange}`,
      message: `📊 <b>Week Summary: ${reportData.weekRange}</b>

📈 <b>Key Metrics:</b>
• Active Clients: ${reportData.metricsData.clientsActive}
• Revenue Generated: ₹${reportData.metricsData.revenueGenerated.toLocaleString()}
• Tasks Completed: ${reportData.metricsData.tasksCompleted}
• System Uptime: ${reportData.metricsData.systemUptime}%

🌟 <b>Week Highlights:</b>
${reportData.highlights.map(highlight => `• ${highlight}`).join('\n')}

🎯 <b>Next Week Focus:</b>
${reportData.nextWeekFocus.map(focus => `• ${focus}`).join('\n')}

👑 <i>Your luxury wedding empire expands with strategic elegance.</i>`,
      priority: 'low',
      timestamp: new Date().toISOString()
    };

    return this.sendMessage(message);
  }
}

export default SolTelegramService;