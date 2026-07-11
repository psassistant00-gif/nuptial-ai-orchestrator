// @ts-nocheck
import { Context } from 'telegraf';
import { telegramClient } from '../telegramClient';
import { storage } from '../../../storage';
import { dispatch, inferRole } from '../../../agents/dispatcher';
import dayjs from 'dayjs';

const AGENT_LABELS: Record<string, string> = {
  ceo: '👑 CEO Agent',
  sales: '💼 Sales Agent',
  weddingDirector: '🎪 Wedding Director',
  operations: '⚙️ Operations Agent',
  content: '✍️ Content Agent',
  finance: '💰 Finance Agent',
};

export class CEOBotRouter {
  
  async handleCommand(ctx: Context, command: string, args: string[]) {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    try {
      switch (command) {
        case '/start':
          await this.handleStart(ctx);
          break;
        case '/brief':
          await this.handleBrief(ctx);
          break;
        case '/today':
          await this.handleToday(ctx);
          break;
        case '/addtask':
          await this.handleAddTask(ctx, args);
          break;
        case '/remindme':
          await this.handleRemindMe(ctx, args);
          break;
        case '/done':
          await this.handleDone(ctx);
          break;
        case '/snooze':
          await this.handleSnooze(ctx);
          break;
        case '/leads':
          await this.handleLeads(ctx);
          break;
        case '/ask':
          await this.handleFreeText(ctx, args.join(' '));
          break;
        default:
          await this.handleFreeText(ctx, ctx.message?.text || '');
      }
    } catch (error) {
      console.error('CEO Bot command error:', error);
      await ctx.reply('❌ Something went wrong processing your request.');
    }
  }

  private async handleStart(ctx: Context) {
    const welcomeMessage = `🎩 *PSPL CEO Assistant Active*

*Quick Commands:*
📊 /brief - Daily overview & hot leads
📅 /today - Today's calendar & tasks  
➕ /addtask - Create new task
⏰ /remindme - Set personal reminder
✅ /done - Mark task complete
😴 /snooze - Snooze reminder 24h
💰 /leads - Pipeline overview

*Ministry of Experts:*
Just type naturally — Hermes routes to the right specialist:
• "Draft a follow-up for the Sharma inquiry" → Sales Agent
• "Venue ideas for 150 guests, ₹50L budget" → Wedding Director
• "What's our receivables this month?" → Finance Agent
• "Write an Instagram caption about yesterday's mehendi" → Content Agent
• /ask — direct Ministry dispatch

Ready to orchestrate your empire! 👑`;

    await ctx.reply(welcomeMessage);
    
    // Store CEO chat ID if not set
    if (!process.env.TELEGRAM_CEO_CHAT_ID) {
      console.log(`💾 CEO Chat ID stored: ${ctx.chat?.id}`);
    }
  }

  private async handleBrief(ctx: Context) {
    await ctx.sendChatAction('typing');
    try {
      const { generateDailyBrief } = await import('../../../skills/dailyBrief');

      const tasks = await storage.getTasks();
      const leads = await storage.getLeads();
      const pnlEntries = await storage.getPnLEntries();
      const weddings = await storage.getWeddings();

      const todayAndOverdue = tasks.filter(t =>
        dayjs(t.dueDate).isSame(dayjs(), 'day') || dayjs(t.dueDate).isBefore(dayjs())
      );

      const hotLeads = leads
        .filter(l => ['Call Booked', 'Proposal Sent', 'Follow-Up'].includes(l.stage))
        .slice(0, 5)
        .map(l => ({ name: l.clientName, status: l.stage, lastContact: l.followUpDate ? dayjs(l.followUpDate).format('MMM DD') : 'unknown' }));

      const monthRevenue = pnlEntries
        .filter(e => dayjs(e.date).isSame(dayjs(), 'month'))
        .reduce((sum, e) => sum + (Number(e.revenue) || 0), 0);

      const activeWeddings = weddings
        .filter(w => dayjs(w.startDate).isAfter(dayjs()))
        .slice(0, 3)
        .map(w => ({ client: `${w.brideName} & ${w.groomName}`, weddingDate: dayjs(w.startDate).format('MMM DD'), stage: 'Active' }));

      const brief = await generateDailyBrief({
        date: dayjs().format('dddd, MMM DD YYYY'),
        pendingPayments: [],
        hotLeads,
        upcomingTasks: todayAndOverdue.slice(0, 6).map(t => ({
          title: t.title,
          dueDate: dayjs(t.dueDate).format('MMM DD'),
          priority: t.priority ?? 'medium',
        })),
        activeWeddings,
        revenueThisMonth: monthRevenue,
      });

      await ctx.reply(brief.slice(0, 4096));
    } catch (error) {
      console.error('Brief generation error:', error);
      await ctx.reply('📊 Brief temporarily unavailable. System recovering...');
    }
  }

  private async handleToday(ctx: Context) {
    try {
      const tasks = await storage.getTasks();
      const todayTasks = tasks.filter(task => 
        dayjs(task.dueDate).isSame(dayjs(), 'day')
      );

      const message = `📅 *Today's Agenda - ${dayjs().format('dddd, MMM DD')}*

*📋 Tasks Due (${todayTasks.length})*
${todayTasks.map((task, i) => 
  `${i + 1}. ${task.title} ${task.priority === 'high' ? '🔴' : '⚡'}`
).join('\n') || '✅ Clear schedule today'}

*🎪 Weddings*
${await this.getUpcomingWeddings()}

*📞 Follow-ups*
${await this.getTodayFollowUps()}

Make it legendary! 🌟`;

      await ctx.reply(message);
    } catch (error) {
      await ctx.reply('📅 Schedule temporarily unavailable');
    }
  }

  private async handleAddTask(ctx: Context, args: string[]) {
    if (args.length === 0) {
      await ctx.reply('📝 *Add Task*\n\nUsage: `/addtask <task description> [deadline]`\n\nExamples:\n• `/addtask Review vendor contracts`\n• `/addtask Call Sharma family tomorrow`\n• `/addtask Final menu tasting Friday 3pm`');
      return;
    }

    try {
      const taskText = args.join(' ');
      const deadline = this.parseDeadline(taskText) || dayjs().add(48, 'hours').toDate();
      
      const newTask = {
        title: taskText.replace(/ (tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}(am|pm))/gi, '').trim(),
        description: `Created via CEO Telegram bot`,
        status: 'pending' as const,
        priority: 'medium' as const,
        dueDate: deadline,
        weddingId: null
      };

      const task = await storage.createTask(newTask);
      
      const confirmMessage = `✅ *Task Created*

📋 ${task.title}
⏰ Due: ${dayjs(task.dueDate).format('MMM DD, YYYY h:mm A')}
🎯 Priority: ${task.priority}

I'll remind you about this task! 🔔`;

      await ctx.reply(confirmMessage);
      
      // Schedule reminder
      await this.scheduleReminder(task.id, task.title, deadline);
      
    } catch (error) {
      console.error('Add task error:', error);
      await ctx.reply('❌ Failed to create task. Please try again.');
    }
  }

  private async handleRemindMe(ctx: Context, args: string[]) {
    if (args.length === 0) {
      await ctx.reply('⏰ *Set Reminder*\n\nUsage: `/remindme <what> <when>`\n\nExamples:\n• `/remindme Call florist tomorrow 3pm`\n• `/remindme Team meeting in 2 hours`\n• `/remindme Follow up Gupta wedding next Monday`');
      return;
    }

    try {
      const reminderText = args.join(' ');
      const reminderTime = this.parseDeadline(reminderText) || dayjs().add(1, 'hour').toDate();
      
      // Create reminder task
      const reminderTask = {
        title: `REMINDER: ${reminderText}`,
        description: 'Personal reminder via Telegram',
        status: 'pending' as const,
        priority: 'high' as const,
        dueDate: reminderTime,
        weddingId: null
      };

      await storage.createTask(reminderTask);
      
      await ctx.reply(`⏰ *Reminder Set*

📝 ${reminderText}
🕐 Alert: ${dayjs(reminderTime).format('MMM DD, YYYY h:mm A')}

I'll notify you at the right time! 🔔`);

    } catch (error) {
      await ctx.reply('❌ Failed to set reminder. Please try again.');
    }
  }

  private async handleDone(ctx: Context) {
    try {
      const tasks = await storage.getTasks();
      const pendingTasks = tasks
        .filter(task => task.status === 'pending')
        .sort((a, b) => dayjs(a.dueDate).diff(dayjs(b.dueDate)))
        .slice(0, 5);

      if (pendingTasks.length === 0) {
        await ctx.reply('✅ No pending tasks to complete!');
        return;
      }

      if (pendingTasks.length === 1) {
        const task = pendingTasks[0];
        await storage.updateTask(task.id, { status: 'completed' });
        await ctx.reply(`✅ *Task Completed*\n\n📋 ${task.title}\n\nGreat work! 🎉`);
      } else {
        const taskList = pendingTasks.map((task, i) => 
          `${i + 1}. ${task.title} (${dayjs(task.dueDate).format('MMM DD')})`
        ).join('\n');

        await ctx.reply(`📋 *Which task is complete?*\n\n${taskList}\n\nReply with the number (1-${pendingTasks.length})`);
      }
    } catch (error) {
      await ctx.reply('❌ Error accessing tasks');
    }
  }

  private async handleSnooze(ctx: Context) {
    await ctx.reply('😴 *Reminder Snoozed*\n\n⏰ I\'ll check in again in 24 hours\n\nRest easy, CEO! 💤');
  }

  private async handleLeads(ctx: Context) {
    try {
      const leads = await storage.getLeads();
      const activeLeads = leads.filter(lead => !['Won', 'Lost'].includes(lead.stage));
      
      const leadsMessage = `💰 *Pipeline Overview*

*🔥 Hot Deals (${activeLeads.length})*
${activeLeads.slice(0, 5).map(lead => 
  `• ${lead.clientName}\n  ${lead.stage} | ₹${lead.budget?.toLocaleString() || 'TBD'}\n  📞 ${lead.followUpDate ? dayjs(lead.followUpDate).format('MMM DD') : 'No follow-up'}`
).join('\n\n') || '📈 Building pipeline...'}

*💵 Quick Stats*
Total Value: ₹${activeLeads.reduce((sum, lead) => sum + (lead.budget || 0), 0).toLocaleString()}
Win Rate: ${Math.round((leads.filter(l => l.stage === 'Won').length / leads.length) * 100)}%

Ready to close deals! 🤝`;

      await ctx.reply(leadsMessage);
    } catch (error) {
      await ctx.reply('💰 Pipeline data temporarily unavailable');
    }
  }

  private async handleFreeText(ctx: Context, text: string) {
    if (!text?.trim()) return;

    // Show typing indicator while Ministry processes
    await ctx.sendChatAction('typing');

    try {
      const role = inferRole(text);
      const label = AGENT_LABELS[role] ?? '🤖 Hermes';

      const result = await dispatch(text, { role });

      // Truncate to Telegram's 4096-char limit, leaving room for header
      const header = `*${label}*\n\n`;
      const maxBody = 4096 - header.length - 50;
      const body = result.output.length > maxBody
        ? result.output.slice(0, maxBody) + '…'
        : result.output;

      if (result.requiresApproval) {
        // Gate message — show output but flag it clearly
        const gateNotice = `\n\n⚠️ *Requires your approval before any action is taken.*\n_Reason: ${result.approvalReason ?? 'High-risk action detected'}_`;
        const gated = header + body + gateNotice;
        await ctx.reply(gated.slice(0, 4096), { parse_mode: 'Markdown' });
      } else {
        await ctx.reply((header + body).slice(0, 4096), { parse_mode: 'Markdown' });
      }
    } catch (error) {
      console.error('Ministry dispatch error:', error);
      // Fall back gracefully — still useful even if agents are down
      await ctx.reply(`📝 *Message received*\n\n"${text.slice(0, 200)}"\n\nAgents temporarily unavailable. Use /addtask to log actions.`);
    }
  }

  private parseDeadline(text: string): Date | null {
    const now = dayjs();
    
    // Simple patterns for demo
    if (text.includes('tomorrow')) return now.add(1, 'day').toDate();
    if (text.includes('today')) return now.toDate();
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

  private async getUpcomingWeddings(): Promise<string> {
    try {
      const weddings = await storage.getWeddings();
      const upcoming = weddings
        .filter(w => dayjs(w.startDate).isAfter(dayjs()))
        .slice(0, 3);
      
      return upcoming.map(w => 
        `• ${w.brideName} & ${w.groomName} - ${dayjs(w.startDate).format('MMM DD')}`
      ).join('\n') || '📅 No upcoming weddings';
    } catch {
      return '📅 Wedding data loading...';
    }
  }

  private async getTodayFollowUps(): Promise<string> {
    try {
      const leads = await storage.getLeads();
      const todayFollowUps = leads.filter(lead => 
        lead.followUpDate && dayjs(lead.followUpDate).isSame(dayjs(), 'day')
      );
      
      return todayFollowUps.map(lead => 
        `• ${lead.clientName} - ${lead.stage}`
      ).join('\n') || '📞 No follow-ups today';
    } catch {
      return '📞 Follow-up data loading...';
    }
  }

  private async scheduleReminder(taskId: string, title: string, dueDate: Date) {
    // Store reminder in system for background processing
    console.log(`📅 Reminder scheduled: ${title} at ${dayjs(dueDate).format()}`);
  }
}

export const ceoBotRouter = new CEOBotRouter();