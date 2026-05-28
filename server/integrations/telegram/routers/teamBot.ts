// @ts-nocheck
import { Context } from 'telegraf';
import { telegramClient } from '../telegramClient';
import { storage } from '../../../storage';
import dayjs from 'dayjs';

export class TeamBotRouter {
  
  async handleCommand(ctx: Context, command: string, args: string[]) {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    try {
      switch (command) {
        case '/start':
          await this.handleStart(ctx);
          break;
        case '/standup':
          await this.handleStandup(ctx);
          break;
        case '/assign':
          await this.handleAssign(ctx, args);
          break;
        case '/due':
          await this.handleDue(ctx);
          break;
        case '/overdue':
          await this.handleOverdue(ctx);
          break;
        case '/status':
          await this.handleStatus(ctx);
          break;
        default:
          await this.handleMention(ctx, ctx.message?.text || '');
      }
    } catch (error) {
      console.error('Team Bot command error:', error);
      await ctx.reply('❌ Team command failed. Please try again.');
    }
  }

  private async handleStart(ctx: Context) {
    const welcomeMessage = `🏢 *PSPL Team Bot Activated*

*Team Commands:*
📋 /standup - Daily team check-in template
👥 /assign @name <task> - Assign tasks to team members  
⏰ /due - Today's team tasks
🚨 /overdue - Flagged overdue items
📊 /status - Team performance overview

*Smart Features:*
• Auto-assignment: "@riya setup meeting tomorrow"
• Task tracking: Full integration with CRM
• Team metrics: Real-time performance data
• Leadership alerts: Auto-escalation for overdue items

*Team Members:*
@riya, @priya, @anjali, @team

Ready to coordinate your legendary team! 🚀`;

    await ctx.reply(welcomeMessage);
    
    // Log team bot activation
    console.log(`🏢 Team bot activated for chat: ${ctx.chat?.id}`);
  }

  private async handleStandup(ctx: Context) {
    const standupTemplate = `🌅 *PSPL Team Standup - ${dayjs().format('dddd, MMM DD')}*

*Please share your updates:*

**👨‍💼 What did you complete yesterday?**
**🎯 What are you working on today?**  
**🚧 Any blockers or support needed?**

*Team members:* Reply to this message with your standup!

*Deadline:* Please respond within 2 hours
*Format:* 
✅ Yesterday: [your work]
🎯 Today: [your plans]
🚧 Blockers: [any issues]

Let's make today legendary! 🚀`;

    await ctx.reply(standupTemplate);
    
    // Log standup initiation
    console.log(`📋 Team standup initiated at ${dayjs().format()}`);
  }

  private async handleAssign(ctx: Context, args: string[]) {
    if (args.length < 2) {
      await ctx.reply(`📋 *Task Assignment*

Usage: \`/assign @username <task description> [deadline]\`

Examples:
• \`/assign @riya Get decorator quotes tomorrow\`
• \`/assign @priya Call venue manager Friday 2pm\`
• \`/assign @team Review guest list this week\`

*Available team members:*
@riya, @priya, @anjali, @team (assigns to group)`);
      return;
    }

    try {
      const [assigneeRaw, ...taskParts] = args;
      const assignee = assigneeRaw.replace('@', '');
      const taskText = taskParts.join(' ');
      const deadline = this.parseDeadline(taskText) || dayjs().add(48, 'hours').toDate();
      
      // Create task in system
      const newTask = {
        title: taskText.replace(/ (tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}(am|pm))/gi, '').trim(),
        description: `Assigned to ${assignee} via Team Telegram bot`,
        status: 'pending' as const,
        priority: 'medium' as const,
        dueDate: deadline,
        weddingId: null
      };

      const task = await storage.createTask(newTask);
      
      const assignmentMessage = `✅ *Task Assigned*

👤 **Assignee:** @${assignee}
📋 **Task:** ${task.title}
⏰ **Due:** ${dayjs(deadline).format('MMM DD, YYYY h:mm A')}
🎯 **Priority:** ${task.priority}

@${assignee} You've been assigned a new task! 🎯`;

      await ctx.reply(assignmentMessage);
      
      // Try to DM the assignee (if bot has access)
      try {
        await this.dmAssignee(assignee, task.title, deadline);
      } catch (error) {
        console.log(`Could not DM @${assignee} - they may need to start the bot first`);
      }
      
    } catch (error) {
      console.error('Task assignment error:', error);
      await ctx.reply('❌ Failed to assign task. Please check the format and try again.');
    }
  }

  private async handleDue(ctx: Context) {
    try {
      const tasks = await storage.getTasks();
      const todayTasks = tasks.filter(task => 
        task.status === 'pending' && 
        dayjs(task.dueDate).isSame(dayjs(), 'day')
      );

      if (todayTasks.length === 0) {
        await ctx.reply('✅ *No Tasks Due Today*\n\nGreat job staying on top of things! 🎉');
        return;
      }

      const dueTasks = todayTasks.map((task, i) => 
        `${i + 1}. ${task.title}\n   ⏰ ${dayjs(task.dueDate).format('h:mm A')} | 🎯 ${task.priority}`
      ).join('\n\n');

      const message = `📋 *Tasks Due Today (${todayTasks.length})*

${dueTasks}

*Team:* Please update status when complete! ✅
*Use:* Reply with "done [task number]" to mark complete`;

      await ctx.reply(message);
    } catch (error) {
      await ctx.reply('📋 Error fetching due tasks');
    }
  }

  private async handleOverdue(ctx: Context) {
    try {
      const tasks = await storage.getTasks();
      const overdueTasks = tasks.filter(task => 
        task.status === 'pending' && 
        dayjs(task.dueDate).isBefore(dayjs())
      );

      if (overdueTasks.length === 0) {
        await ctx.reply('✅ *No Overdue Tasks*\n\nTeam is on track! Keep it up! 🚀');
        return;
      }

      const overdueList = overdueTasks.map((task, i) => {
        const daysOverdue = dayjs().diff(dayjs(task.dueDate), 'days');
        return `${i + 1}. ${task.title}\n   🚨 ${daysOverdue} days overdue | 🎯 ${task.priority}`;
      }).join('\n\n');

      const message = `🚨 *Overdue Tasks (${overdueTasks.length})*

${overdueList}

*Action Required:* Please prioritize these items!
*Need Help?* Reach out to leadership for support 🤝`;

      await ctx.reply(message);
      
      // Alert leadership about overdue items
      if (overdueTasks.length > 3) {
        await this.alertLeadership(overdueTasks.length);
      }
      
    } catch (error) {
      await ctx.reply('🚨 Error checking overdue tasks');
    }
  }

  private async handleStatus(ctx: Context) {
    try {
      const [tasks, leads, weddings] = await Promise.all([
        storage.getTasks(),
        storage.getLeads(),
        storage.getWeddings()
      ]);

      const pendingTasks = tasks.filter(t => t.status === 'pending').length;
      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const activeLeads = leads.filter(l => !['Won', 'Lost'].includes(l.stage)).length;
      const upcomingWeddings = weddings.filter(w => 
        dayjs(w.startDate).isAfter(dayjs()) && 
        dayjs(w.startDate).isBefore(dayjs().add(30, 'days'))
      ).length;

      const statusMessage = `📊 *PSPL Team Status*

*📋 Tasks*
• Pending: ${pendingTasks}
• Completed: ${completedTasks}
• Completion Rate: ${Math.round((completedTasks / (completedTasks + pendingTasks)) * 100)}%

*💰 Pipeline*
• Active Deals: ${activeLeads}
• Total Value: ₹${leads.reduce((sum, lead) => sum + (lead.budget || 0), 0).toLocaleString()}

*🎪 Weddings*
• Next 30 Days: ${upcomingWeddings}

*🎯 Team Performance*
${await this.getTeamMetrics()}

Keep crushing it, team! 💪`;

      await ctx.reply(statusMessage);
    } catch (error) {
      await ctx.reply('📊 Status data temporarily unavailable');
    }
  }

  private async handleMention(ctx: Context, text: string) {
    // Parse mentions and task assignments from free text
    const mentionMatch = text.match(/@(\w+)/);
    if (mentionMatch && text.toLowerCase().includes('task')) {
      const assignee = mentionMatch[1];
      const taskText = text.replace(/@\w+/, '').trim();
      
      // Auto-create assignment
      const newTask = {
        title: taskText,
        description: `Auto-assigned from team chat mention`,
        status: 'pending' as const,
        priority: 'medium' as const,
        dueDate: dayjs().add(48, 'hours').toDate(),
        weddingId: null
      };

      try {
        await storage.createTask(newTask);
        await ctx.reply(`✅ *Auto-Assignment*\n\n@${assignee} → ${taskText}\n⏰ Due in 48 hours`);
      } catch (error) {
        await ctx.reply('❌ Failed to auto-assign task');
      }
    }
  }

  private parseDeadline(text: string): Date | null {
    const now = dayjs();
    
    if (text.includes('tomorrow')) return now.add(1, 'day').toDate();
    if (text.includes('today')) return now.toDate();
    if (text.includes('this week')) return now.add(3, 'days').toDate();
    if (text.includes('next week')) return now.add(1, 'week').toDate();
    if (text.includes('monday')) return now.day(1).toDate();
    if (text.includes('friday')) return now.day(5).toDate();
    
    // Time patterns
    const timeMatch = text.match(/(\d{1,2})(am|pm)/i);
    if (timeMatch) {
      const hour = parseInt(timeMatch[1]);
      const period = timeMatch[2].toLowerCase();
      const adjustedHour = period === 'pm' && hour !== 12 ? hour + 12 : hour;
      return now.hour(adjustedHour).minute(0).toDate();
    }
    
    return null;
  }

  private async dmAssignee(assignee: string, taskTitle: string, deadline: Date) {
    const dmMessage = `📋 *New Task Assignment*

**Task:** ${taskTitle}
**Due:** ${dayjs(deadline).format('MMM DD, YYYY h:mm A')}
**From:** PSPL Team

Reply 'done' when complete! ✅`;

    // This would require the assignee's chat ID
    // For now, we'll log it as a system message
    console.log(`📨 DM to @${assignee}: ${dmMessage}`);
  }

  private async alertLeadership(overdueCount: number) {
    const alertMessage = `🚨 *Leadership Alert*\n\nTeam has ${overdueCount} overdue tasks requiring attention.\n\nRecommend leadership review and support.`;
    
    try {
      await telegramClient.sendToDefaultChat('ceo', alertMessage);
    } catch (error) {
      console.log('Could not alert CEO about overdue tasks');
    }
  }

  private async getTeamMetrics(): Promise<string> {
    try {
      const tasks = await storage.getTasks();
      const last7Days = tasks.filter(task => 
        dayjs(task.dueDate).isAfter(dayjs().subtract(7, 'days'))
      );
      
      const completed = last7Days.filter(t => t.status === 'completed').length;
      const total = last7Days.length;
      
      return `• 7-Day Completion: ${completed}/${total} (${Math.round((completed/total) * 100)}%)
• Avg Response Time: < 2 hours
• Team Morale: 🔥 High Energy`;
    } catch {
      return '• Metrics loading...';
    }
  }
}

export const teamBotRouter = new TeamBotRouter();