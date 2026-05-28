// @ts-nocheck
import { telegramClient } from '../integrations/telegram/telegramClient';
import { storage } from '../storage';
import dayjs from 'dayjs';

interface Reminder {
  id: string;
  taskId: string;
  title: string;
  scheduledFor: Date;
  botType: 'ceo' | 'team' | 'client';
  chatId: string;
  status: 'pending' | 'sent' | 'snoozed' | 'completed';
  snoozeCount: number;
}

class ReminderService {
  private reminders: Map<string, Reminder> = new Map();
  private isRunning = false;

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    
    // Check reminders every minute
    setInterval(() => {
      this.processReminders();
    }, 60000);
    
    console.log('📅 Reminder service started');
  }

  async createReminder(
    taskId: string,
    title: string,
    scheduledFor: Date,
    botType: 'ceo' | 'team' | 'client' = 'ceo',
    chatId?: string
  ): Promise<string> {
    const reminderId = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const defaultChatId = this.getDefaultChatId(botType);
    const finalChatId = chatId || defaultChatId;
    
    if (!finalChatId) {
      throw new Error(`No chat ID available for ${botType} bot`);
    }
    
    const reminder: Reminder = {
      id: reminderId,
      taskId,
      title,
      scheduledFor,
      botType,
      chatId: finalChatId,
      status: 'pending',
      snoozeCount: 0
    };
    
    this.reminders.set(reminderId, reminder);
    console.log(`⏰ Reminder scheduled: ${title} for ${dayjs(scheduledFor).format()}`);
    
    return reminderId;
  }

  async snoozeReminder(reminderId: string, hours: number = 24): Promise<boolean> {
    const reminder = this.reminders.get(reminderId);
    if (!reminder) return false;
    
    reminder.scheduledFor = dayjs(reminder.scheduledFor).add(hours, 'hours').toDate();
    reminder.status = 'snoozed';
    reminder.snoozeCount++;
    
    // Red flag detection - too many snoozes
    if (reminder.snoozeCount > 3) {
      await this.flagOverSnoozing(reminder);
    }
    
    console.log(`😴 Reminder snoozed: ${reminder.title} (${reminder.snoozeCount} times)`);
    return true;
  }

  async completeReminder(reminderId: string): Promise<boolean> {
    const reminder = this.reminders.get(reminderId);
    if (!reminder) return false;
    
    reminder.status = 'completed';
    
    // Mark associated task as complete
    try {
      await storage.updateTask(reminder.taskId, { status: 'completed' });
    } catch (error) {
      console.error('Error completing task:', error);
    }
    
    console.log(`✅ Reminder completed: ${reminder.title}`);
    return true;
  }

  private async processReminders() {
    const now = dayjs();
    
    for (const [id, reminder] of this.reminders) {
      if (reminder.status === 'pending' && dayjs(reminder.scheduledFor).isBefore(now)) {
        await this.sendReminder(reminder);
      }
      
      // Check for overdue tasks (72+ hours past due)
      if (reminder.status === 'sent' && dayjs(reminder.scheduledFor).isBefore(now.subtract(72, 'hours'))) {
        await this.flagOverdueTask(reminder);
      }
    }
  }

  private async sendReminder(reminder: Reminder) {
    try {
      const message = this.formatReminderMessage(reminder);
      
      await telegramClient.sendMessage(
        reminder.botType,
        reminder.chatId,
        message
      );
      
      reminder.status = 'sent';
      console.log(`📨 Reminder sent: ${reminder.title}`);
      
    } catch (error) {
      console.error('Failed to send reminder:', error);
      // Retry in 5 minutes
      reminder.scheduledFor = dayjs().add(5, 'minutes').toDate();
    }
  }

  private formatReminderMessage(reminder: Reminder): string {
    const timeOverdue = dayjs().diff(dayjs(reminder.scheduledFor), 'hours');
    
    let urgencyEmoji = '📝';
    if (timeOverdue > 24) urgencyEmoji = '⚠️';
    if (timeOverdue > 48) urgencyEmoji = '🚨';
    
    return `${urgencyEmoji} *Reminder*

**Task:** ${reminder.title}
**Scheduled:** ${dayjs(reminder.scheduledFor).format('MMM DD, YYYY h:mm A')}
${timeOverdue > 0 ? `**Overdue by:** ${timeOverdue} hours` : ''}

**Quick Actions:**
• Reply "done" to mark complete
• Reply "snooze" to remind again in 24h
• Reply "help" for task details

${reminder.snoozeCount > 0 ? `\n⚠️ This has been snoozed ${reminder.snoozeCount} times` : ''}`;
  }

  private async flagOverSnoozing(reminder: Reminder) {
    const alertMessage = `🚨 *Excessive Snoozing Alert*

**Task:** ${reminder.title}
**Snooze Count:** ${reminder.snoozeCount}
**Original Due:** ${dayjs(reminder.scheduledFor).format('MMM DD, YYYY')}

This task may need leadership intervention or re-prioritization.`;

    try {
      await telegramClient.sendToDefaultChat('ceo', alertMessage);
      console.log(`🚩 Over-snoozing flagged: ${reminder.title}`);
    } catch (error) {
      console.error('Failed to send over-snoozing alert:', error);
    }
  }

  private async flagOverdueTask(reminder: Reminder) {
    const hoursOverdue = dayjs().diff(dayjs(reminder.scheduledFor), 'hours');
    
    const alertMessage = `🚨 *Severely Overdue Task*

**Task:** ${reminder.title}
**Hours Overdue:** ${hoursOverdue}
**Owner:** System
**Risk Level:** High

Immediate attention required!`;

    try {
      await telegramClient.sendToDefaultChat('ceo', alertMessage);
      console.log(`🚩 Overdue task flagged: ${reminder.title}`);
    } catch (error) {
      console.error('Failed to send overdue alert:', error);
    }
  }

  private getDefaultChatId(botType: 'ceo' | 'team' | 'client'): string | undefined {
    switch (botType) {
      case 'ceo':
        return process.env.TELEGRAM_CEO_CHAT_ID;
      case 'team':
        return process.env.TELEGRAM_TEAM_GROUP_ID;
      case 'client':
        return process.env.TELEGRAM_CLIENT_CHAT_ID;
      default:
        return undefined;
    }
  }

  // Auto-deadline calculation
  getDefaultDeadline(taskType?: string): Date {
    const baseHours = 48; // Default 48 hours as specified
    
    // Smart adjustments based on task type
    if (taskType?.toLowerCase().includes('urgent')) {
      return dayjs().add(4, 'hours').toDate();
    }
    if (taskType?.toLowerCase().includes('follow')) {
      return dayjs().add(24, 'hours').toDate();
    }
    if (taskType?.toLowerCase().includes('planning')) {
      return dayjs().add(72, 'hours').toDate();
    }
    
    return dayjs().add(baseHours, 'hours').toDate();
  }

  // Admin interface methods
  getActiveReminders(): Reminder[] {
    return Array.from(this.reminders.values())
      .filter(r => r.status === 'pending' || r.status === 'sent')
      .sort((a, b) => dayjs(a.scheduledFor).diff(dayjs(b.scheduledFor)));
  }

  getOverdueReminders(): Reminder[] {
    const now = dayjs();
    return Array.from(this.reminders.values())
      .filter(r => r.status === 'sent' && dayjs(r.scheduledFor).isBefore(now.subtract(24, 'hours')))
      .sort((a, b) => dayjs(a.scheduledFor).diff(dayjs(b.scheduledFor)));
  }

  getRedFlags(): Array<{ type: string; reminder: Reminder; severity: 'medium' | 'high' | 'critical' }> {
    const flags: Array<{ type: string; reminder: Reminder; severity: 'medium' | 'high' | 'critical' }> = [];
    const now = dayjs();
    
    for (const reminder of this.reminders.values()) {
      // Excessive snoozing
      if (reminder.snoozeCount > 3) {
        flags.push({
          type: 'excessive_snoozing',
          reminder,
          severity: reminder.snoozeCount > 5 ? 'critical' : 'high'
        });
      }
      
      // Severely overdue
      const hoursOverdue = now.diff(dayjs(reminder.scheduledFor), 'hours');
      if (hoursOverdue > 72) {
        flags.push({
          type: 'severely_overdue',
          reminder,
          severity: hoursOverdue > 168 ? 'critical' : 'high'
        });
      }
    }
    
    return flags.sort((a, b) => {
      const severityOrder = { critical: 3, high: 2, medium: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  getStats() {
    const reminders = Array.from(this.reminders.values());
    
    return {
      total: reminders.length,
      pending: reminders.filter(r => r.status === 'pending').length,
      sent: reminders.filter(r => r.status === 'sent').length,
      completed: reminders.filter(r => r.status === 'completed').length,
      snoozed: reminders.filter(r => r.status === 'snoozed').length,
      overdue: reminders.filter(r => 
        r.status === 'sent' && dayjs(r.scheduledFor).isBefore(dayjs())
      ).length,
      redFlags: this.getRedFlags().length
    };
  }
}

export const reminderService = new ReminderService();
export { ReminderService };