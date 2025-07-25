// WhatsApp Business API Integration (replacing Telegram)
import axios from 'axios';

const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WHATSAPP_API_URL = 'https://graph.facebook.com/v18.0';

interface WhatsAppMessage {
  to: string;
  message: string;
  type: 'text' | 'template' | 'image' | 'document';
  templateName?: string;
  templateParams?: string[];
}

interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

class WhatsAppService {
  private apiKey: string;
  private phoneNumberId: string;
  private isConfigured: boolean;

  constructor() {
    this.apiKey = WHATSAPP_API_KEY || '';
    this.phoneNumberId = WHATSAPP_PHONE_NUMBER_ID || '';
    this.isConfigured = !!(this.apiKey && this.phoneNumberId);
    
    if (!this.isConfigured) {
      console.log('WhatsApp API not configured. Messages will be logged locally.');
    } else {
      console.log('WhatsApp Business API initialized successfully');
    }
  }

  async sendMessage(messageData: WhatsAppMessage): Promise<WhatsAppResponse> {
    try {
      if (!this.isConfigured) {
        console.log(`[WhatsApp Mock] Message to ${messageData.to}: ${messageData.message}`);
        return { 
          success: true, 
          messageId: `mock_${Date.now()}`,
          error: 'WhatsApp API not configured - message logged locally'
        };
      }

      const payload = {
        messaging_product: 'whatsapp',
        to: messageData.to,
        type: messageData.type,
        text: {
          body: messageData.message
        }
      };

      const response = await axios.post(
        `${WHATSAPP_API_URL}/${this.phoneNumberId}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.messages && response.data.messages[0]) {
        return {
          success: true,
          messageId: response.data.messages[0].id
        };
      }

      return {
        success: false,
        error: 'No message ID returned from WhatsApp API'
      };

    } catch (error) {
      console.error('WhatsApp API Error:', error);
      
      // Log message locally if API fails
      console.log(`[WhatsApp Fallback] Message to ${messageData.to}: ${messageData.message}`);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown WhatsApp API error'
      };
    }
  }

  async sendBusinessUpdate(updateType: string, data: any): Promise<WhatsAppResponse> {
    let message = '';
    
    switch (updateType) {
      case 'daily_digest':
        message = this.formatDailyDigest(data);
        break;
      case 'lead_alert':
        message = this.formatLeadAlert(data);
        break;
      case 'task_reminder':
        message = this.formatTaskReminder(data);
        break;
      case 'revenue_update':
        message = this.formatRevenueUpdate(data);
        break;
      case 'security_alert':
        message = this.formatSecurityAlert(data);
        break;
      default:
        message = `📱 *Business Update*\n\n${data.message || 'System notification'}`;
    }

    return this.sendMessage({
      to: process.env.WHATSAPP_BUSINESS_PHONE || data.phoneNumber,
      message,
      type: 'text'
    });
  }

  private formatDailyDigest(data: any): string {
    return `🌅 *Daily Business Digest*
    
📊 *Today's Overview:*
• New Leads: ${data.newLeads || 0}
• Revenue: ₹${(data.revenue || 0).toLocaleString()}
• Pending Tasks: ${data.pendingTasks || 0}
• Active Clients: ${data.activeClients || 0}

🎯 *Priority Focus:*
${data.priorities ? data.priorities.map((p: string) => `• ${p}`).join('\n') : '• No urgent items'}

📈 *Performance:*
• System Uptime: ${data.systemUptime || 99}%
• Conversion Rate: ${data.conversionRate || 65}%

💫 *Strategic Insight:* Your wedding empire grows through systematic execution.`;
  }

  private formatLeadAlert(data: any): string {
    return `🔥 *New Lead Alert*

👰‍♀️ *Client:* ${data.clientName}
💰 *Budget:* ₹${(data.budget || 0).toLocaleString()}
📍 *Event Type:* ${data.eventType}
⏰ *Timeline:* ${data.timeline}
📞 *Contact:* ${data.phone || 'Not provided'}

💡 *Action Required:* Schedule consultation call within 24 hours.
🎯 *Probability:* ${data.probability || 50}% conversion likelihood`;
  }

  private formatTaskReminder(data: any): string {
    return `⚡ *Task Reminder*

📋 *Task:* ${data.taskTitle}
🗓️ *Due:* ${data.dueDate}
⭐ *Priority:* ${data.priority}
👤 *Assigned to:* ${data.assignedTo}

📝 *Description:* ${data.description || 'No additional details'}

🎯 Status update needed by EOD.`;
  }

  private formatRevenueUpdate(data: any): string {
    return `💰 *Revenue Update*

📊 *This Month:* ₹${(data.monthlyRevenue || 0).toLocaleString()}
📈 *Growth:* ${data.growthPercentage || 0}% vs last month
🎯 *Target Progress:* ${data.targetProgress || 0}%

💼 *Active Pipeline:* ₹${(data.pipelineValue || 0).toLocaleString()}
🏆 *Top Performer:* ${data.topPerformer || 'Team collaboration'}

✨ Your luxury empire continues to flourish!`;
  }

  private formatSecurityAlert(data: any): string {
    return `🛡️ *Security Alert*

⚠️ *Alert Type:* ${data.alertType}
⏰ *Detected:* ${data.timestamp}
🔍 *Details:* ${data.description}

🎯 *Action Required:* ${data.actionRequired || 'Review security logs'}
📊 *Risk Level:* ${data.riskLevel || 'Medium'}

🔒 System security monitoring active.`;
  }

  async sendTemplate(templateName: string, to: string, params: string[] = []): Promise<WhatsAppResponse> {
    try {
      if (!this.isConfigured) {
        console.log(`[WhatsApp Mock] Template ${templateName} to ${to} with params:`, params);
        return { 
          success: true, 
          messageId: `mock_template_${Date.now()}` 
        };
      }

      const payload = {
        messaging_product: 'whatsapp',
        to: to,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: 'en'
          },
          components: params.length > 0 ? [{
            type: 'body',
            parameters: params.map(param => ({
              type: 'text',
              text: param
            }))
          }] : []
        }
      };

      const response = await axios.post(
        `${WHATSAPP_API_URL}/${this.phoneNumberId}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0]?.id
      };

    } catch (error) {
      console.error('WhatsApp Template Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Template send failed'
      };
    }
  }

  isReady(): boolean {
    return this.isConfigured;
  }

  getStatus(): { configured: boolean; phoneNumberId?: string } {
    return {
      configured: this.isConfigured,
      phoneNumberId: this.isConfigured ? this.phoneNumberId : undefined
    };
  }
}

// Export singleton instance
export const whatsappService = new WhatsAppService();

// Export functions for compatibility
export const sendMessage = (messageData: WhatsAppMessage) => whatsappService.sendMessage(messageData);
export const sendBusinessUpdate = (updateType: string, data: any) => whatsappService.sendBusinessUpdate(updateType, data);
export const sendTemplate = (templateName: string, to: string, params: string[] = []) => whatsappService.sendTemplate(templateName, to, params);
export const isWhatsAppConfigured = () => whatsappService.isReady();
export const getWhatsAppStatus = () => whatsappService.getStatus();

export default whatsappService;