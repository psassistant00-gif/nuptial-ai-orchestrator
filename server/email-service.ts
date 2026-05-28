// @ts-nocheck
import nodemailer from 'nodemailer';
import type { LeadsPipeline, User } from '@shared/schema';

// Email service configuration
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export class EmailService {
  // Cold lead notification email
  static async sendColdLeadAlert(lead: LeadsPipeline, assignedPlanner?: User) {
    if (!process.env.SMTP_USER) {
      console.log('📧 SMTP not configured - Cold lead alert logged:', {
        leadName: lead.clientName,
        stage: lead.currentStage,
        daysSinceUpdate: this.calculateDaysSince(lead.lastContactDate)
      });
      return { success: false, reason: 'SMTP not configured' };
    }

    const daysSinceUpdate = this.calculateDaysSince(lead.lastContactDate);
    const urgencyLevel = daysSinceUpdate > 14 ? 'URGENT' : 'ATTENTION';
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f43f5e, #ec4899); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">❄️ Cold Lead Alert</h1>
          <p style="color: white; opacity: 0.9; margin: 5px 0 0 0;">${urgencyLevel} - Action Required</p>
        </div>
        
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-top: 0;">Lead Details</h2>
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 15px 0;">
            <p><strong>Client:</strong> ${lead.clientName}</p>
            <p><strong>Event Type:</strong> ${lead.eventType}</p>
            <p><strong>Current Stage:</strong> ${lead.currentStage}</p>
            <p><strong>Budget Estimate:</strong> ₹${lead.budgetEstimate?.toLocaleString()}</p>
            <p><strong>Days Since Last Contact:</strong> ${daysSinceUpdate} days</p>
            <p><strong>Probability:</strong> ${lead.probability}%</p>
          </div>
          
          <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0;">
            <h3 style="color: #dc2626; margin-top: 0;">Recommended Actions:</h3>
            <ul style="color: #374151;">
              <li>Schedule immediate follow-up call</li>
              <li>Send personalized proposal update</li>
              <li>Review budget alignment</li>
              <li>Consider special offer or incentive</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.APP_URL}/leads" 
               style="background: #f43f5e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              View Lead in CRM
            </a>
          </div>
        </div>
        
        <div style="background: #374151; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>Nuptial AI Orchestrator - Luxury Wedding Planning CRM</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: assignedPlanner?.email || process.env.ADMIN_EMAIL,
      subject: `❄️ ${urgencyLevel}: Cold Lead - ${lead.clientName} (${daysSinceUpdate} days inactive)`,
      html: emailHtml
    };

    try {
      await transporter.sendMail(mailOptions);
      return { success: true, recipient: mailOptions.to };
    } catch (error) {
      console.error('Failed to send cold lead email:', error);
      return { success: false, error: error.message };
    }
  }

  // Client onboarding welcome email
  static async sendClientWelcomeEmail(clientEmail: string, clientName: string, otp: string) {
    if (!process.env.SMTP_USER) {
      console.log('📧 Client welcome email logged:', { clientEmail, otp });
      return { success: false, reason: 'SMTP not configured' };
    }

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f43f5e, #ec4899, #d946ef); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">💫 Welcome to Your Wedding Portal</h1>
          <p style="color: white; opacity: 0.9; margin: 10px 0 0 0; font-size: 16px;">Your luxury wedding planning dashboard is ready</p>
        </div>
        
        <div style="padding: 40px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-top: 0;">Hello ${clientName}!</h2>
          
          <p style="color: #374151; line-height: 1.6; font-size: 16px;">
            Your personalized wedding planning portal is now live! You can track your events, 
            upload documents, manage RSVPs, and stay connected with your planning team.
          </p>
          
          <div style="background: white; padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center; border: 2px solid #f43f5e;">
            <h3 style="color: #f43f5e; margin-top: 0;">Your Access Code</h3>
            <div style="background: #fef2f2; color: #dc2626; font-size: 32px; font-weight: bold; padding: 15px; border-radius: 8px; letter-spacing: 4px;">
              ${otp}
            </div>
            <p style="color: #6b7280; margin-bottom: 0; font-size: 14px;">This code expires in 24 hours</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1f2937; margin-top: 0;">What You Can Do:</h3>
            <ul style="color: #374151; line-height: 1.8;">
              <li>📋 View your complete event timeline</li>
              <li>📸 Upload outfit photos and decoration ideas</li>
              <li>👥 Manage guest RSVPs and dietary preferences</li>
              <li>💰 Track budget and payment milestones</li>
              <li>📞 Direct communication with your planner</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 35px;">
            <a href="${process.env.APP_URL}/client-portal" 
               style="background: linear-gradient(135deg, #f43f5e, #ec4899); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; font-size: 16px;">
              Access Your Portal
            </a>
          </div>
          
          <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin: 25px 0;">
            <p style="color: #0c4a6e; margin: 0; font-size: 14px;">
              <strong>Need Help?</strong> Reply to this email or call your dedicated planner. 
              We're here to make your wedding dreams come true!
            </p>
          </div>
        </div>
        
        <div style="background: #374151; color: white; padding: 20px; text-align: center;">
          <p style="margin: 0; font-size: 14px; opacity: 0.8;">
            Nuptial AI Orchestrator - Luxury Wedding Planning Excellence
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: clientEmail,
      subject: `💫 Welcome ${clientName} - Your Wedding Portal is Ready!`,
      html: emailHtml
    };

    try {
      await transporter.sendMail(mailOptions);
      return { success: true, recipient: clientEmail };
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return { success: false, error: error.message };
    }
  }

  // Admin approval notification email
  static async sendApprovalNotification(adminEmail: string, itemType: string, itemDetails: any) {
    if (!process.env.SMTP_USER) {
      console.log('📧 Approval notification logged:', { itemType, itemDetails });
      return { success: false, reason: 'SMTP not configured' };
    }

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f59e0b; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">⚠️ Approval Required</h1>
          <p style="color: white; opacity: 0.9; margin: 5px 0 0 0;">${itemType} needs your review</p>
        </div>
        
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-top: 0;">Item Details</h2>
          <div style="background: white; padding: 20px; border-radius: 8px;">
            <pre style="color: #374151; font-family: monospace; white-space: pre-wrap;">${JSON.stringify(itemDetails, null, 2)}</pre>
          </div>
          
          <div style="text-align: center; margin-top: 25px;">
            <a href="${process.env.APP_URL}/admin" 
               style="background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Review & Approve
            </a>
          </div>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: adminEmail,
      subject: `⚠️ Approval Required: ${itemType}`,
      html: emailHtml
    };

    try {
      await transporter.sendMail(mailOptions);
      return { success: true, recipient: adminEmail };
    } catch (error) {
      console.error('Failed to send approval email:', error);
      return { success: false, error: error.message };
    }
  }

  // Daily digest email
  static async sendDailyDigest(recipients: string[], digestData: any) {
    if (!process.env.SMTP_USER) {
      console.log('📧 Daily digest logged:', digestData);
      return { success: false, reason: 'SMTP not configured' };
    }

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f43f5e, #ec4899); padding: 25px; text-align: center;">
          <h1 style="color: white; margin: 0;">📊 Daily Business Digest</h1>
          <p style="color: white; opacity: 0.9; margin: 5px 0 0 0;">${new Date().toLocaleDateString()}</p>
        </div>
        
        <div style="padding: 30px; background: #f9fafb;">
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 25px;">
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
              <h3 style="color: #f43f5e; margin-top: 0;">New Leads</h3>
              <div style="font-size: 24px; font-weight: bold; color: #1f2937;">${digestData.newLeads || 0}</div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
              <h3 style="color: #10b981; margin-top: 0;">Revenue</h3>
              <div style="font-size: 24px; font-weight: bold; color: #1f2937;">₹${(digestData.revenue || 0).toLocaleString()}</div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
              <h3 style="color: #f59e0b; margin-top: 0;">Pending Tasks</h3>
              <div style="font-size: 24px; font-weight: bold; color: #1f2937;">${digestData.pendingTasks || 0}</div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
              <h3 style="color: #ef4444; margin-top: 0;">Red Flags</h3>
              <div style="font-size: 24px; font-weight: bold; color: #1f2937;">${digestData.redFlags || 0}</div>
            </div>
          </div>
          
          ${digestData.coldLeads?.length > 0 ? `
          <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0;">
            <h3 style="color: #dc2626; margin-top: 0;">❄️ Cold Leads Requiring Attention</h3>
            <ul style="color: #374151;">
              ${digestData.coldLeads.map(lead => `<li>${lead.clientName} - ${lead.daysSinceUpdate} days inactive</li>`).join('')}
            </ul>
          </div>
          ` : ''}
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.APP_URL}/dashboard" 
               style="background: #f43f5e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              View Full Dashboard
            </a>
          </div>
        </div>
      </div>
    `;

    const results = [];
    for (const recipient of recipients) {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: recipient,
        subject: `📊 Daily Digest - ${new Date().toLocaleDateString()}`,
        html: emailHtml
      };

      try {
        await transporter.sendMail(mailOptions);
        results.push({ recipient, success: true });
      } catch (error) {
        console.error(`Failed to send digest to ${recipient}:`, error);
        results.push({ recipient, success: false, error: error.message });
      }
    }

    return results;
  }

  private static calculateDaysSince(date: Date | string | null): number {
    if (!date) return 999; // Very high number for null dates
    const lastContact = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastContact.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}