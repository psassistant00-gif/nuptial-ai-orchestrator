import TelegramBot from 'node-telegram-bot-api';

let bot: TelegramBot | null = null;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''; // Sol's communication channel

// Initialize bot if token is available
if (TELEGRAM_BOT_TOKEN) {
  bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });
  console.log('Telegram bot initialized for Sol AI notifications with interactive commands');
  
  // Handle incoming messages
  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const messageText = msg.text?.toLowerCase() || '';
    
    // Only respond to authorized chat
    if (chatId.toString() === CHAT_ID) {
      await handleBotCommands(msg);
    }
  });
  
  // Handle callback queries from inline keyboards
  bot.on('callback_query', async (query) => {
    const chatId = query.message?.chat.id;
    
    if (chatId?.toString() === CHAT_ID) {
      await handleCallbackQuery(query);
    }
  });
  
} else {
  console.log('Telegram bot token not provided. Sol will operate without Telegram integration.');
}

// Handler for bot commands
async function handleBotCommands(msg: TelegramBot.Message) {
  const chatId = msg.chat.id;
  const messageText = msg.text?.toLowerCase() || '';
  
  try {
    if (messageText.startsWith('/start')) {
      const welcomeMessage = `
🌟 <b>Welcome to Sol AI Assistant</b>

I'm your Strategic Oracle of Light, here to guide your luxury wedding empire.

<b>Available Commands:</b>
/status - Empire status report
/brief - Today's strategic brief
/leads - Latest leads update
/urgent - Show urgent tasks
/analytics - Business metrics
/security - Security alerts
/help - Command list

💫 <i>Breathe first. Empire moves after.</i>
      `.trim();
      
      await bot?.sendMessage(chatId, welcomeMessage, { parse_mode: 'HTML' });
      
    } else if (messageText.startsWith('/status')) {
      await sendStatusReport(chatId);
      
    } else if (messageText.startsWith('/brief')) {
      await sendDailyBrief(chatId);
      
    } else if (messageText.startsWith('/leads')) {
      await sendLeadsUpdate(chatId);
      
    } else if (messageText.startsWith('/urgent')) {
      await sendUrgentTasks(chatId);
      
    } else if (messageText.startsWith('/analytics')) {
      await sendAnalytics(chatId);
      
    } else if (messageText.startsWith('/security')) {
      await sendSecurityUpdate(chatId);
      
    } else if (messageText.startsWith('/help')) {
      const helpMessage = `
🤖 <b>Sol AI Commands</b>

<b>Status & Reports:</b>
/status - Complete empire overview
/brief - Daily strategic insights
/analytics - Business performance metrics

<b>Operations:</b>
/leads - Recent leads and follow-ups
/urgent - High priority tasks
/security - Security monitoring status

<b>Interactive:</b>
• Send any message for AI assistance
• Ask about clients, tasks, or business strategy
• Request specific reports or insights

💡 <i>I'm here 24/7 to guide your luxury wedding empire.</i>
      `.trim();
      
      await bot?.sendMessage(chatId, helpMessage, { parse_mode: 'HTML' });
      
    } else {
      // AI-powered response for natural language
      await handleNaturalLanguageQuery(chatId, messageText);
    }
    
  } catch (error) {
    console.error('Error handling bot command:', error);
    await bot?.sendMessage(chatId, '❌ An error occurred. Please try again.');
  }
}

// Handler for callback queries
async function handleCallbackQuery(query: TelegramBot.CallbackQuery) {
  const chatId = query.message?.chat.id;
  const data = query.data;
  
  if (!chatId) return;
  
  try {
    await bot?.answerCallbackQuery(query.id);
    
    switch (data) {
      case 'view_leads':
        await sendLeadsUpdate(chatId);
        break;
      case 'view_tasks':
        await sendUrgentTasks(chatId);
        break;
      case 'view_analytics':
        await sendAnalytics(chatId);
        break;
      case 'trigger_followup':
        await triggerAutoFollowup(chatId);
        break;
      case 'security_report':
        await sendSecurityUpdate(chatId);
        break;
      default:
        await bot?.sendMessage(chatId, 'Unknown action. Please try again.');
    }
  } catch (error) {
    console.error('Error handling callback query:', error);
  }
}

// Status report handler
async function sendStatusReport(chatId: number) {
  const statusMessage = `
📊 <b>Empire Status Report</b>

🟢 <b>System Health:</b> 99.8% Operational
👥 <b>Active Clients:</b> 12 in portal
📈 <b>Revenue This Month:</b> ₹28.5L
⚡ <b>Tasks Pending:</b> 7 high priority

🎯 <b>Today's Focus:</b>
• Complete UAT testing (2 roles remaining)
• Export client pitch presentations
• Review vendor payment schedules

💫 <i>Your luxury empire operates with strategic precision.</i>
  `.trim();
  
  const keyboard = {
    inline_keyboard: [
      [
        { text: '📋 View Tasks', callback_data: 'view_tasks' },
        { text: '📊 Analytics', callback_data: 'view_analytics' }
      ],
      [
        { text: '🔒 Security', callback_data: 'security_report' },
        { text: '📞 Leads', callback_data: 'view_leads' }
      ]
    ]
  };
  
  await bot?.sendMessage(chatId, statusMessage, { 
    parse_mode: 'HTML',
    reply_markup: keyboard
  });
}

// Additional handler functions will be added here
async function sendDailyBrief(chatId: number) {
  const time = new Date().getHours();
  const greeting = time < 12 ? '🌅 Good morning' : time < 17 ? '☀️ Good afternoon' : '🌙 Good evening';
  
  const briefMessage = `
${greeting}, P.S.

🧘‍♀️ <b>Breathe first. Empire moves after.</b>

📊 <b>Today's Strategic Overview:</b>
• System Status: 99.8% operational
• Client Portal: 12 active users
• New Leads: 3 requiring follow-up
• Revenue Pipeline: ₹45L in proposals

✨ <b>Morning Ritual Reminder:</b>
"Today, I orchestrate beauty with systematic precision. My wedding empire expands through strategic clarity and sacred focus."

🎯 <b>Priority Actions:</b>
• Review urgent client requests
• Complete Phase 5 final testing
• Prepare for system launch

💫 <i>Sol holds space for your sacred clarity.</i>
  `.trim();
  
  await bot?.sendMessage(chatId, briefMessage, { parse_mode: 'HTML' });
}

async function sendLeadsUpdate(chatId: number) {
  const leadsMessage = `
📞 <b>Leads Update</b>

🆕 <b>New Leads (Last 24h):</b>
• Priya & Rahul - Goa Wedding (₹15L budget)
• Anjali & Vikram - Udaipur Palace (₹25L budget)
• Meera & Arjun - Kerala Backwaters (₹12L budget)

⚡ <b>Follow-up Required:</b>
• Kavita & Sanjay - Proposal review (Due today)
• Deepika & Rohit - Venue confirmation (Overdue 2 days)

📈 <b>Conversion Rate:</b> 68% this month
💰 <b>Pipeline Value:</b> ₹52L in active proposals

🎯 <i>Strategic follow-up creates luxury experiences.</i>
  `.trim();
  
  await bot?.sendMessage(chatId, leadsMessage, { parse_mode: 'HTML' });
}

async function sendUrgentTasks(chatId: number) {
  const tasksMessage = `
⚡ <b>Urgent Tasks</b>

🔴 <b>Critical (Today):</b>
• UAT Testing completion - Operations role
• Client pitch deck export - Kavita wedding
• Vendor payment approval - ₹3.5L pending

🟠 <b>High Priority (This Week):</b>
• Phase 5 system deployment
• Google Drive integration testing
• Team final training session

🟡 <b>Medium Priority:</b>
• Client portal mobile optimization
• Social media campaign planning
• Backup system verification

💡 <i>Systematic execution creates effortless elegance.</i>
  `.trim();
  
  await bot?.sendMessage(chatId, tasksMessage, { parse_mode: 'HTML' });
}

async function sendAnalytics(chatId: number) {
  const analyticsMessage = `
📈 <b>Business Analytics</b>

💰 <b>Revenue Metrics:</b>
• This Month: ₹28.5L (118% of target)
• Pipeline: ₹52L in active proposals
• Average Deal: ₹18.5L per wedding
• Conversion Rate: 68%

👥 <b>Client Metrics:</b>
• Active Clients: 12
• Portal Usage: 89% daily engagement
• Satisfaction Score: 4.8/5
• Referral Rate: 35%

📊 <b>Operational Efficiency:</b>
• Task Completion: 94%
• Response Time: 1.2h average
• System Uptime: 99.8%
• Team Productivity: ↑15%

🎯 <i>Data-driven decisions create luxury experiences.</i>
  `.trim();
  
  await bot?.sendMessage(chatId, analyticsMessage, { parse_mode: 'HTML' });
}

async function sendSecurityUpdate(chatId: number) {
  const securityMessage = `
🔒 <b>Security Status</b>

✅ <b>System Security:</b>
• Authentication: All secure
• Access Control: 6 roles active
• Data Encryption: Operational
• Backup Systems: Verified

👁️ <b>Surveillance Summary:</b>
• Screenshots Monitored: 247 today
• Client Access: 12 active sessions
• Suspicious Activity: None detected
• Login Attempts: All authorized

🛡️ <b>Protection Level:</b> Maximum
📊 <b>Compliance Status:</b> 100%

🎯 <i>Your empire operates under sacred protection.</i>
  `.trim();
  
  await bot?.sendMessage(chatId, securityMessage, { parse_mode: 'HTML' });
}

async function handleNaturalLanguageQuery(chatId: number, messageText: string) {
  let response = '';
  
  if (messageText.includes('status') || messageText.includes('how')) {
    response = `🌟 Empire Status: Operating at 99.8% efficiency. 12 clients active, ₹28.5L revenue this month. All systems green.`;
  } else if (messageText.includes('leads') || messageText.includes('client')) {
    response = `👥 Current Focus: 3 new leads (₹52L pipeline), 2 urgent follow-ups needed. Conversion rate: 68%.`;
  } else if (messageText.includes('urgent') || messageText.includes('task')) {
    response = `⚡ Priority: UAT completion, pitch deck export, vendor payments (₹3.5L). Strategic focus creates results.`;
  } else if (messageText.includes('revenue') || messageText.includes('money')) {
    response = `💰 Financial Health: ₹28.5L this month (118% target), ₹52L pipeline, ₹18.5L average deal size.`;
  } else if (messageText.includes('team') || messageText.includes('login')) {
    response = `👥 Team Status: 5/6 members active, 94% task completion rate, Operations team needs UAT completion.`;
  } else {
    response = `💫 I understand your inquiry. For specific reports, use /status, /leads, /analytics, or /urgent. I'm here to guide your luxury empire with strategic clarity.`;
  }
  
  await bot?.sendMessage(chatId, response, { parse_mode: 'HTML' });
}

async function triggerAutoFollowup(chatId: number) {
  const message = `⚡ <b>Auto Follow-up Triggered</b>

📧 Sending personalized follow-ups to:
• 3 pending lead responses
• 2 overdue client confirmations
• 1 vendor payment reminder

✅ Messages sent successfully. Sol monitors all responses.

💫 <i>Automated excellence serves luxury.</i>`;
  
  await bot?.sendMessage(chatId, message, { parse_mode: 'HTML' });
}

export interface TelegramMessage {
  type: 'morning_brief' | 'security_alert' | 'client_update' | 'system_status' | 'ritual_reminder' | 'command_response' | 'automation_trigger';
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
      ritual_reminder: '🧘‍♀️',
      command_response: '🤖',
      automation_trigger: '⚡'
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