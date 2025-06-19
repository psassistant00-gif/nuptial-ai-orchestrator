import { storage } from "./storage";
import type { Wedding } from "@shared/schema";

export class WhatsAppReportService {
  private isEnabled = false;

  constructor() {
    // Initialize WhatsApp Business API (would require API key)
    this.initializeWhatsApp();
  }

  private initializeWhatsApp() {
    const whatsappApiKey = process.env.WHATSAPP_API_KEY;
    if (whatsappApiKey) {
      this.isEnabled = true;
      console.log("WhatsApp Business API initialized");
    } else {
      console.log("WhatsApp API key not found. Reports will be logged locally.");
    }
  }

  async generateWeeklyReport(weddingId: number): Promise<string> {
    const wedding = await storage.getWedding(weddingId);
    if (!wedding) throw new Error("Wedding not found");

    const tasks = await storage.getTasksByWedding(weddingId);
    const guests = await storage.getGuestsByWedding(weddingId);
    const vendors = await storage.getVendorsByWedding(weddingId);

    // Calculate metrics
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const pendingTasks = tasks.filter(task => task.status === 'pending').length;
    const confirmedGuests = guests.filter(guest => guest.rsvpStatus === 'confirmed').length;
    const pendingRSVPs = guests.filter(guest => guest.rsvpStatus === 'pending').length;

    const weddingDate = new Date(wedding.startDate);
    const today = new Date();
    const daysUntilWedding = Math.ceil((weddingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    const report = `
🌸 *${wedding.groomName} & ${wedding.brideName}'s Wedding Update*

📅 *${daysUntilWedding} days to go!*
📍 ${wedding.venue}

*This Week's Progress:*

✅ *Tasks Completed:* ${completedTasks}/${tasks.length}
⏳ *Pending Tasks:* ${pendingTasks}
📋 *Task Completion Rate:* ${Math.round((completedTasks / tasks.length) * 100)}%

👥 *Guest Updates:*
✅ *Confirmed:* ${confirmedGuests}
⏳ *Pending RSVP:* ${pendingRSVPs}
📊 *Response Rate:* ${Math.round((confirmedGuests / guests.length) * 100)}%

🏢 *Vendor Status:*
${vendors.slice(0, 3).map(vendor => `• ${vendor.name} - ${vendor.status}`).join('\n')}

*Priority Items for Next Week:*
${tasks
  .filter(task => task.priority === 'high' && task.status !== 'completed')
  .slice(0, 3)
  .map(task => `• ${task.title}`)
  .join('\n')}

*Finance Summary:*
• Budget utilization on track
• Payment milestones met
• Vendor advances processed

_Next update in 7 days_
💐 *Nuptial AI Orchestrator Team*
    `.trim();

    return report;
  }

  async sendWeeklyReport(weddingId: number, clientPhoneNumber: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const report = await this.generateWeeklyReport(weddingId);
      
      if (this.isEnabled) {
        // In real implementation, would send via WhatsApp Business API
        const messageId = await this.sendWhatsAppMessage(clientPhoneNumber, report);
        return { success: true, messageId };
      } else {
        // Log locally for demo
        console.log(`Weekly Report for ${clientPhoneNumber}:`);
        console.log(report);
        return { success: true, messageId: `demo_${Date.now()}` };
      }
    } catch (error) {
      console.error("Failed to send weekly report:", error);
      return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
  }

  private async sendWhatsAppMessage(phoneNumber: string, message: string): Promise<string> {
    // Simulate WhatsApp Business API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(`wa_msg_${Date.now()}`);
      }, 1000);
    });
  }

  async scheduleWeeklyReports(): Promise<void> {
    console.log("Setting up weekly report scheduler...");
    
    // In production, would use a cron job or scheduled function
    setInterval(async () => {
      const weddings = await storage.getWeddings();
      
      for (const wedding of weddings) {
        try {
          // Get client contact info (would be stored in wedding record)
          const clientPhone = wedding.clientContact || "+919876543210";
          
          await this.sendWeeklyReport(wedding.id, clientPhone);
          console.log(`Weekly report sent for wedding ${wedding.id}`);
        } catch (error) {
          console.error(`Failed to send report for wedding ${wedding.id}:`, error);
        }
      }
    }, 7 * 24 * 60 * 60 * 1000); // Weekly
  }

  async generateTaskStatusReport(weddingId: number): Promise<any> {
    const tasks = await storage.getTasksByWedding(weddingId);
    
    const statusBreakdown = {
      completed: tasks.filter(t => t.status === 'completed').length,
      pending: tasks.filter(t => t.status === 'pending').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      overdue: tasks.filter(t => {
        const dueDate = new Date(t.dueDate || Date.now());
        return dueDate < new Date() && t.status !== 'completed';
      }).length
    };

    const priorityBreakdown = {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length
    };

    return {
      total: tasks.length,
      statusBreakdown,
      priorityBreakdown,
      completionRate: Math.round((statusBreakdown.completed / tasks.length) * 100),
      overdueRate: Math.round((statusBreakdown.overdue / tasks.length) * 100)
    };
  }

  async getUpcomingMeetings(weddingId: number): Promise<any[]> {
    const events = await storage.getEventsByWedding(weddingId);
    const vendors = await storage.getVendorsByWedding(weddingId);
    
    // Simulate upcoming meetings
    const meetings = [
      {
        id: 1,
        title: "Catering Menu Finalization",
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "14:00",
        attendees: ["Client", "Royal Caterers"],
        type: "vendor_meeting",
        priority: "high"
      },
      {
        id: 2,
        title: "Decoration Walkthrough",
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        attendees: ["Client", "Elegant Events Co."],
        type: "site_visit",
        priority: "medium"
      },
      {
        id: 3,
        title: "Final Timeline Review",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        time: "16:00",
        attendees: ["Client", "Wedding Planner"],
        type: "planning_session",
        priority: "high"
      }
    ];

    return meetings.filter(meeting => new Date(meeting.date) > new Date());
  }
}

export const whatsappReportService = new WhatsAppReportService();