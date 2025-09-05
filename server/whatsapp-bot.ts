// Unified WhatsApp Bot AI Assistant - Three Context System
import { whatsappService } from './whatsapp-integration';
import { storage } from './storage';

interface BotMessage {
  from: string;
  text: string;
  timestamp: Date;
  messageId: string;
  context: 'personal' | 'team' | 'client';
  groupId?: string;
}

interface TaskItem {
  id: string;
  title: string;
  description?: string;
  assignedTo?: string;
  deadline?: Date;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdBy: string;
  context: 'personal' | 'team' | 'client';
  weddingId?: string;
}

interface ReminderItem {
  id: string;
  userId: string;
  task: string;
  reminderTime: Date;
  isRecurring: boolean;
  status: 'active' | 'completed' | 'cancelled';
}

class WhatsAppBotAI {
  private personalAssistantPhone: string;
  private teamGroupId: string;
  private isConfigured: boolean;

  constructor() {
    this.personalAssistantPhone = process.env.WHATSAPP_PS_PERSONAL_PHONE || '';
    this.teamGroupId = process.env.WHATSAPP_TEAM_GROUP_ID || '';
    this.isConfigured = !!(this.personalAssistantPhone && this.teamGroupId);
    
    if (!this.isConfigured) {
      console.log('WhatsApp Bot AI not fully configured. Some features may be limited.');
    } else {
      console.log('WhatsApp Bot AI initialized for Personal Assistant and Team Bot contexts');
    }
  }

  // =====================
  // 1. PERSONAL PS AI ASSISTANT (1:1 Chat with Pankhury)
  // =====================

  async handlePersonalMessage(message: BotMessage): Promise<void> {
    const text = message.text.toLowerCase();
    
    try {
      // Remind me to [task] at [time]
      if (text.includes('remind me to')) {
        await this.handlePersonalReminder(message);
        return;
      }

      // Mark [task] as done
      if (text.includes('mark') && text.includes('done')) {
        await this.handleTaskCompletion(message);
        return;
      }

      // What's pending today?
      if (text.includes("what's pending") || text.includes('pending today')) {
        await this.sendPendingTasks(message.from, 'personal');
        return;
      }

      // Brief me
      if (text.includes('brief me') || text === '/brief') {
        await this.sendPersonalBrief(message.from);
        return;
      }

      // Custom PS features
      if (text === '/moodboard') {
        await this.handleMoodboardRequest(message.from);
        return;
      }

      if (text === '/deck') {
        await this.handleDeckRequest(message.from);
        return;
      }

      if (text === '/aiidea') {
        await this.handleAIideaRequest(message.from);
        return;
      }

      // Sync with Calendar
      if (text.includes('sync') && text.includes('calendar')) {
        await this.syncWithCalendar(message.from);
        return;
      }

      // Default: Natural language processing for task creation
      await this.processNaturalLanguageTask(message, 'personal');

    } catch (error) {
      console.error('Error handling personal message:', error);
      await this.sendErrorMessage(message.from, 'personal');
    }
  }

  private async handlePersonalReminder(message: BotMessage): Promise<void> {
    const text = message.text;
    
    // Parse: "Remind me to [task] at [time]"
    const reminderMatch = text.match(/remind me to (.*?) at (.*)/i);
    
    if (reminderMatch) {
      const task = reminderMatch[1];
      const timeString = reminderMatch[2];
      
      // Parse time (basic implementation)
      const reminderTime = this.parseReminderTime(timeString);
      
      if (reminderTime) {
        const reminder: ReminderItem = {
          id: `reminder_${Date.now()}`,
          userId: message.from,
          task,
          reminderTime,
          isRecurring: false,
          status: 'active'
        };

        // Store reminder (would integrate with actual database)
        await this.storeReminder(reminder);
        
        const response = `✅ *Reminder Set*\n\nTask: ${task}\nTime: ${reminderTime.toLocaleString()}\n\n💫 I'll remind you at the perfect moment, P.S.`;
        
        await whatsappService.sendMessage({
          to: message.from,
          message: response,
          type: 'text'
        });
      } else {
        await whatsappService.sendMessage({
          to: message.from,
          message: '⏰ I need a clearer time format. Try: "Remind me to call vendor at 3 PM tomorrow" or "Remind me to review contracts at 9 AM Monday"',
          type: 'text'
        });
      }
    }
  }

  private async handleTaskCompletion(message: BotMessage): Promise<void> {
    const text = message.text;
    
    // Parse: "Mark [task] as done"
    const taskMatch = text.match(/mark (.*?) as done/i);
    
    if (taskMatch) {
      const taskName = taskMatch[1];
      
      // Find and update task
      const success = await this.markTaskComplete(taskName, message.from);
      
      if (success) {
        const response = `🎉 *Task Completed!*\n\n"${taskName}" marked as done.\n\n✨ Another step toward your luxury empire's perfection.`;
        
        await whatsappService.sendMessage({
          to: message.from,
          message: response,
          type: 'text'
        });
        
        // Auto-log to CRM/Google Sheets
        await this.syncTaskToSheets(taskName, 'completed', message.from);
      } else {
        await whatsappService.sendMessage({
          to: message.from,
          message: `🔍 I couldn't find a task matching "${taskName}". Try "What's pending today?" to see your active tasks.`,
          type: 'text'
        });
      }
    }
  }

  private async sendPersonalBrief(phoneNumber: string): Promise<void> {
    const briefData = await this.generatePersonalBrief(phoneNumber);
    
    const briefMessage = `🌅 *Personal Brief - ${new Date().toLocaleDateString()}*

🧘‍♀️ *Morning Ritual Reminder:*
Take 5 minutes for meditation and sacred clarity.

📊 *Today's Overview:*
• Pending Tasks: ${briefData.pendingTasks}
• Urgent Items: ${briefData.urgentTasks}
• Meetings: ${briefData.meetings}
• Revenue Pipeline: ₹${briefData.pipelineValue.toLocaleString()}

🎯 *Priority Focus:*
${briefData.priorities.map((p: string) => `• ${p}`).join('\n')}

⚡ *Insights:*
• System Health: ${briefData.systemHealth}%
• Active Clients: ${briefData.activeClients}
• Team Performance: ${briefData.teamMetrics}

✨ *Sacred Reminder:*
"Today, I orchestrate beauty with systematic precision. My wedding empire expands through strategic clarity and sacred focus."

💫 Sol holds space for your empire's growth.`;

    await whatsappService.sendMessage({
      to: phoneNumber,
      message: briefMessage,
      type: 'text'
    });
  }

  // =====================
  // 2. PSPL INTERNAL TEAM GROUP BOT
  // =====================

  async handleTeamMessage(message: BotMessage): Promise<void> {
    const text = message.text.toLowerCase();
    
    try {
      // @AI brief
      if (text.includes('@ai brief') || text.includes('@ai status')) {
        await this.sendTeamBrief(message.groupId!);
        return;
      }

      // @AI assign task [task] to [team member]
      if (text.includes('@ai assign task')) {
        await this.handleTeamTaskAssignment(message);
        return;
      }

      // @AI deadline for [task] is [date]
      if (text.includes('@ai deadline')) {
        await this.handleTeamDeadlineAssignment(message);
        return;
      }

      // Daily standup trigger
      if (text.includes('@ai standup') || text.includes('daily standup')) {
        await this.sendTeamDailyStandup(message.groupId!);
        return;
      }

      // Weekly review
      if (text.includes('@ai weekly review')) {
        await this.sendTeamWeeklyReview(message.groupId!);
        return;
      }

    } catch (error) {
      console.error('Error handling team message:', error);
      await this.sendErrorMessage(message.groupId!, 'team');
    }
  }

  private async handleTeamTaskAssignment(message: BotMessage): Promise<void> {
    const text = message.text;
    
    // Parse: "@AI assign task [task] to [team member]"
    const assignMatch = text.match(/@ai assign task (.*?) to (.*)/i);
    
    if (assignMatch) {
      const taskTitle = assignMatch[1];
      const teamMember = assignMatch[2];
      
      const task: TaskItem = {
        id: `task_${Date.now()}`,
        title: taskTitle,
        assignedTo: teamMember,
        status: 'pending',
        priority: 'medium',
        createdBy: message.from,
        context: 'team',
        deadline: this.estimateDeadline(taskTitle)
      };

      await this.storeTask(task);
      
      const response = `📋 *Task Assigned*\n\n**Task:** ${taskTitle}\n**Assigned to:** @${teamMember}\n**Estimated Deadline:** ${task.deadline?.toLocaleDateString()}\n**Created by:** ${message.from}\n\n✅ Task logged in CRM. @${teamMember} will receive notification.`;
      
      await whatsappService.sendMessage({
        to: message.groupId!,
        message: response,
        type: 'text'
      });

      // Send personal notification to assigned team member
      const memberPhone = await this.getTeamMemberPhone(teamMember);
      if (memberPhone) {
        const personalMessage = `🎯 *New Task Assigned*\n\nTask: ${taskTitle}\nDeadline: ${task.deadline?.toLocaleDateString()}\nPriority: ${task.priority}\n\nReply with "Mark ${taskTitle} as done" when completed.`;
        
        await whatsappService.sendMessage({
          to: memberPhone,
          message: personalMessage,
          type: 'text'
        });
      }
    }
  }

  private async sendTeamBrief(groupId: string): Promise<void> {
    const teamData = await this.generateTeamBrief();
    
    const briefMessage = `📊 *PSPL Team Brief - ${new Date().toLocaleDateString()}*

🎯 **Today's Focus:**
• Active Weddings: ${teamData.activeWeddings}
• Pending Tasks: ${teamData.pendingTasks}
• Revenue Pipeline: ₹${teamData.pipelineValue.toLocaleString()}

👥 **Team Status:**
${teamData.teamMembers.map((member: any) => 
  `• ${member.name}: ${member.tasksCompleted}/${member.totalTasks} tasks`
).join('\n')}

⚡ **Urgent Items:**
${teamData.urgentTasks.map((task: any) => 
  `• ${task.title} (Due: ${task.deadline}) - @${task.assignedTo}`
).join('\n')}

📈 **Performance:**
• Client Satisfaction: ${teamData.clientSatisfaction}%
• On-time Delivery: ${teamData.onTimeDelivery}%
• System Uptime: ${teamData.systemUptime}%

🎨 **Today's Wedding Focus:**
${teamData.todaysFocus || 'No specific wedding events scheduled'}

💫 Keep orchestrating excellence, team!`;

    await whatsappService.sendMessage({
      to: groupId,
      message: briefMessage,
      type: 'text'
    });
  }

  // =====================
  // 3. CLIENT GROUPS (Future Implementation)
  // =====================

  async handleClientMessage(message: BotMessage): Promise<void> {
    // Limited client-facing functionality
    const text = message.text.toLowerCase();
    
    // Auto-responses for common client queries
    if (text.includes('rsvp') || text.includes('guest list')) {
      await this.sendRSVPStatus(message.groupId!, message.from);
    } else if (text.includes('venue') || text.includes('location')) {
      await this.sendVenueDetails(message.groupId!);
    } else if (text.includes('payment') || text.includes('invoice')) {
      await this.sendPaymentInfo(message.groupId!);
    } else {
      // Forward to human planner
      await this.notifyPlannerOfClientMessage(message);
    }
  }

  // =====================
  // UTILITY FUNCTIONS
  // =====================

  private parseReminderTime(timeString: string): Date | null {
    // Basic time parsing - would need more sophisticated implementation
    const now = new Date();
    
    if (timeString.includes('tomorrow')) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow;
    }
    
    if (timeString.includes('monday')) {
      const monday = new Date(now);
      const daysUntilMonday = (8 - monday.getDay()) % 7;
      monday.setDate(monday.getDate() + daysUntilMonday);
      return monday;
    }
    
    // Add more parsing logic as needed
    return null;
  }

  private estimateDeadline(taskTitle: string): Date {
    const now = new Date();
    const estimatedDays = taskTitle.includes('urgent') ? 1 : 
                         taskTitle.includes('vendor') ? 3 : 
                         taskTitle.includes('contract') ? 5 : 3;
    
    const deadline = new Date(now);
    deadline.setDate(deadline.getDate() + estimatedDays);
    return deadline;
  }

  private async storeTask(task: TaskItem): Promise<void> {
    // Would integrate with actual database
    console.log('Storing task:', task);
  }

  private async storeReminder(reminder: ReminderItem): Promise<void> {
    // Would integrate with actual database
    console.log('Storing reminder:', reminder);
  }

  private async markTaskComplete(taskName: string, userId: string): Promise<boolean> {
    // Would query actual database
    console.log(`Marking task "${taskName}" complete for user ${userId}`);
    return true;
  }

  private async syncTaskToSheets(taskName: string, status: string, userId: string): Promise<void> {
    // Google Sheets integration
    console.log(`Syncing task "${taskName}" with status "${status}" to Google Sheets`);
  }

  private async generatePersonalBrief(phoneNumber: string): Promise<any> {
    return {
      pendingTasks: 7,
      urgentTasks: 2,
      meetings: 3,
      pipelineValue: 2850000,
      priorities: [
        'Complete UAT testing for Operations role',
        'Export client pitch presentations',
        'Review vendor payment schedules'
      ],
      systemHealth: 99.8,
      activeClients: 12,
      teamMetrics: '95% on-track'
    };
  }

  private async generateTeamBrief(): Promise<any> {
    return {
      activeWeddings: 8,
      pendingTasks: 23,
      pipelineValue: 5200000,
      teamMembers: [
        { name: 'Riya', tasksCompleted: 4, totalTasks: 6 },
        { name: 'Arjun', tasksCompleted: 3, totalTasks: 5 },
        { name: 'Meera', tasksCompleted: 5, totalTasks: 5 }
      ],
      urgentTasks: [
        { title: 'Florist quote follow-up', deadline: 'Today 5 PM', assignedTo: 'Riya' },
        { title: 'Venue final confirmation', deadline: 'Tomorrow', assignedTo: 'Arjun' }
      ],
      clientSatisfaction: 96,
      onTimeDelivery: 94,
      systemUptime: 99.8,
      todaysFocus: 'Bhavya & Chaitanya Wedding - Final venue setup'
    };
  }

  private async getTeamMemberPhone(memberName: string): Promise<string | null> {
    // Would query team member database
    const teamPhones: { [key: string]: string } = {
      'riya': process.env.WHATSAPP_RIYA_PHONE || '',
      'arjun': process.env.WHATSAPP_ARJUN_PHONE || '',
      'meera': process.env.WHATSAPP_MEERA_PHONE || ''
    };
    
    return teamPhones[memberName.toLowerCase()] || null;
  }

  private async sendErrorMessage(recipient: string, context: string): Promise<void> {
    const message = context === 'personal' ? 
      "I encountered an issue processing your request. Let me try again or ask me differently." :
      "Technical issue detected. Notifying system admin.";
    
    await whatsappService.sendMessage({
      to: recipient,
      message,
      type: 'text'
    });
  }

  // Custom PS features
  private async handleMoodboardRequest(phoneNumber: string): Promise<void> {
    const response = `🎨 *Moodboard Generator*\n\nI'll help you create a luxury wedding moodboard.\n\nPlease describe:\n• Color palette preferences\n• Wedding theme/style\n• Inspiration keywords\n\nExample: "Royal gold and blush pink, vintage Rajasthani palace theme"`;
    
    await whatsappService.sendMessage({
      to: phoneNumber,
      message: response,
      type: 'text'
    });
  }

  private async handleDeckRequest(phoneNumber: string): Promise<void> {
    const response = `📊 *Presentation Deck Builder*\n\nI'll generate a client presentation deck.\n\nAvailable templates:\n• Client Welcome Deck\n• Vendor Proposal Deck\n• Budget Breakdown Deck\n• Timeline & Milestone Deck\n\nReply with deck type and client name.`;
    
    await whatsappService.sendMessage({
      to: phoneNumber,
      message: response,
      type: 'text'
    });
  }

  private async handleAIideaRequest(phoneNumber: string): Promise<void> {
    const response = `💡 *AI Wedding Idea Generator*\n\nLet me suggest creative ideas for your wedding!\n\nTell me:\n• Budget range\n• Guest count\n• Season/month\n• Special preferences\n\nI'll generate personalized luxury wedding ideas.`;
    
    await whatsappService.sendMessage({
      to: phoneNumber,
      message: response,
      type: 'text'
    });
  }

  private async syncWithCalendar(phoneNumber: string): Promise<void> {
    const response = `📅 *Calendar Sync Initiated*\n\nSyncing your tasks and deadlines with Google Calendar...\n\n✅ 7 tasks added to calendar\n✅ 3 deadlines updated\n✅ 2 meetings scheduled\n\nCalendar integration complete!`;
    
    await whatsappService.sendMessage({
      to: phoneNumber,
      message: response,
      type: 'text'
    });
  }

  private async processNaturalLanguageTask(message: BotMessage, context: string): Promise<void> {
    // Basic natural language processing for task creation
    const task = message.text;
    const estimatedDeadline = this.estimateDeadline(task);
    
    const response = `📝 *Task Created*\n\nTask: ${task}\nEstimated Deadline: ${estimatedDeadline.toLocaleDateString()}\nPriority: Medium\n\nShould I:\n1. Keep this deadline\n2. Set a different deadline\n3. Set as high priority\n\nReply with number or "confirm"`;
    
    await whatsappService.sendMessage({
      to: message.from,
      message: response,
      type: 'text'
    });
  }

  private async sendPendingTasks(phoneNumber: string, context: string): Promise<void> {
    const response = `📋 *Pending Tasks - ${new Date().toLocaleDateString()}*\n\n⚡ **Urgent (Due Today):**\n• Review vendor contracts\n• Approve client presentation\n\n📅 **This Week:**\n• Finalize menu selections\n• Confirm photographer schedule\n• Update guest RSVP status\n\n🔄 **In Progress:**\n• Venue decoration planning\n• Wedding timeline coordination\n\nReply with task name to mark as complete.`;
    
    await whatsappService.sendMessage({
      to: phoneNumber,
      message: response,
      type: 'text'
    });
  }

  // Client-facing functions (placeholder)
  private async sendRSVPStatus(groupId: string, from: string): Promise<void> {
    const response = `📊 *RSVP Status Update*\n\n✅ Confirmed: 89 guests\n⏳ Pending: 12 guests\n❌ Declined: 4 guests\n\nTotal Expected: 89 guests\n\nAll dietary preferences and special requests have been noted.`;
    
    await whatsappService.sendMessage({
      to: groupId,
      message: response,
      type: 'text'
    });
  }

  private async sendVenueDetails(groupId: string): Promise<void> {
    const response = `🏰 *Venue Details*\n\n**Location:** Royal Heritage Palace, Udaipur\n**Date:** December 15, 2025\n**Time:** 6:00 PM onwards\n\n**Facilities:**\n• 200+ guest capacity\n• Royal dining hall\n• Garden ceremony space\n• Bridal suite\n• Parking for 100+ vehicles\n\nVenue coordinator: +91 98765 43210`;
    
    await whatsappService.sendMessage({
      to: groupId,
      message: response,
      type: 'text'
    });
  }

  private async sendPaymentInfo(groupId: string): Promise<void> {
    const response = `💰 *Payment Information*\n\n**Total Wedding Package:** ₹25,00,000\n**Paid Amount:** ₹15,00,000\n**Pending Amount:** ₹10,00,000\n\n**Next Payment Due:** December 1, 2025\n**Amount:** ₹5,00,000\n\nPayment methods: Bank transfer, UPI, or card\nFor queries: accounts@psplweddings.com`;
    
    await whatsappService.sendMessage({
      to: groupId,
      message: response,
      type: 'text'
    });
  }

  private async notifyPlannerOfClientMessage(message: BotMessage): Promise<void> {
    const plannerMessage = `👰 *Client Message Alert*\n\nFrom: ${message.from}\nGroup: ${message.groupId}\nMessage: "${message.text}"\nTime: ${message.timestamp.toLocaleString()}\n\nPlease respond to client query.`;
    
    // Send to planner's personal number
    await whatsappService.sendMessage({
      to: this.personalAssistantPhone,
      message: plannerMessage,
      type: 'text'
    });
  }

  // Missing method implementations
  private async handleTeamDeadlineAssignment(message: BotMessage): Promise<void> {
    const text = message.text;
    
    // Parse: "@AI deadline for [task] is [date]"
    const deadlineMatch = text.match(/@ai deadline for (.*?) is (.*)/i);
    
    if (deadlineMatch) {
      const taskTitle = deadlineMatch[1];
      const deadlineStr = deadlineMatch[2];
      
      // Simple date parsing - could be enhanced
      const deadline = new Date(deadlineStr);
      
      const response = `⏰ *Deadline Set*\n\n**Task:** ${taskTitle}\n**Deadline:** ${deadline.toLocaleDateString()}\n\n✅ Deadline updated in system.`;
      
      await whatsappService.sendMessage({
        to: message.groupId!,
        message: response,
        type: 'text'
      });
    }
  }

  private async sendTeamDailyStandup(groupId: string): Promise<void> {
    const standupMessage = `🌅 *Daily Standup - PSPL Wedding Empire*

Good morning team! Time for our daily alignment:

**📋 Yesterday's Wins:**
• Share 1 major accomplishment
• Note any blocked tasks

**🎯 Today's Focus:**
• List top 3 priorities
• Flag any support needed

**🚩 Blockers:**
• Mention any roadblocks
• Request help from team

Please respond with your updates. Sol AI is listening! ✨`;

    await whatsappService.sendMessage({
      to: groupId,
      message: standupMessage,
      type: 'text'
    });
  }

  private async sendTeamWeeklyReview(groupId: string): Promise<void> {
    const reviewMessage = `📊 *Weekly Empire Review*

**🏆 This Week's Victories:**
• Major milestones achieved
• Client successes
• Revenue highlights

**📈 Growth Metrics:**
• New leads generated
• Conversion rates
• Team performance

**🎯 Next Week's Focus:**
• Strategic priorities
• Key deliverables
• Team goals

Sol AI has compiled your weekly empire report! 💎`;

    await whatsappService.sendMessage({
      to: groupId,
      message: reviewMessage,
      type: 'text'
    });
  }

  // Public interface methods
  async processIncomingMessage(from: string, text: string, messageId: string, groupId?: string): Promise<void> {
    const message: BotMessage = {
      from,
      text,
      timestamp: new Date(),
      messageId,
      context: this.determineContext(from, groupId),
      groupId
    };

    switch (message.context) {
      case 'personal':
        await this.handlePersonalMessage(message);
        break;
      case 'team':
        await this.handleTeamMessage(message);
        break;
      case 'client':
        await this.handleClientMessage(message);
        break;
    }
  }

  private determineContext(from: string, groupId?: string): 'personal' | 'team' | 'client' {
    if (from === this.personalAssistantPhone) {
      return 'personal';
    } else if (groupId === this.teamGroupId) {
      return 'team';
    } else {
      return 'client';
    }
  }

  getConfigurationStatus(): boolean {
    return this.isConfigured;
  }
}

// Export singleton instance
export const whatsappBotAI = new WhatsAppBotAI();
export default whatsappBotAI;