// @ts-nocheck
import express from 'express';
import { whatsappBotAI } from './whatsapp-bot';

const router = express.Router();

// Webhook endpoint to receive messages from WhatsApp Business API
router.post('/webhook', async (req, res) => {
  try {
    const { messages, contacts } = req.body;
    
    if (messages && messages.length > 0) {
      for (const message of messages) {
        const messageText = message.text?.body || message.text || '';
        const fromNumber = message.from;
        const messageId = message.id;
        const timestamp = message.timestamp;
        
        // Extract group ID if it's a group message
        const groupId = message.context?.group_id || null;
        
        console.log(`WhatsApp Message Received:
          From: ${fromNumber}
          ${groupId ? `Group: ${groupId}` : 'Direct Message'}
          Text: "${messageText}"
          ID: ${messageId}
          Time: ${new Date(timestamp * 1000).toLocaleString()}`);
        
        // Process message through unified WhatsApp Bot AI
        if (messageText.trim()) {
          await whatsappBotAI.processIncomingMessage(
            fromNumber,
            messageText,
            messageId,
            groupId
          );
        }
        
        // Log non-text messages
        if (!messageText && message.type) {
          console.log(`Non-text message received: ${message.type} from ${fromNumber}`);
        }
      }
    }
    
    // WhatsApp expects a 200 response within 20 seconds
    res.sendStatus(200);
  } catch (error) {
    console.error('Error processing WhatsApp webhook:', error);
    res.sendStatus(500);
  }
});

// Webhook verification for WhatsApp Business API setup
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  
  // Verify webhook with WhatsApp's verification token
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'pspl_webhook_token_2025';
  
  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WhatsApp webhook verified successfully');
    res.status(200).send(challenge);
  } else {
    console.log('WhatsApp webhook verification failed');
    res.sendStatus(403);
  }
});

// Health check endpoint
router.get('/ping', (req, res) => {
  const status = {
    message: 'WhatsApp Bot AI is Live!',
    timestamp: new Date().toISOString(),
    botStatus: whatsappBotAI.isConfigured() ? 'Configured' : 'Pending Configuration',
    contexts: {
      personal: 'Active',
      team: 'Active',
      client: 'Ready'
    },
    version: '1.0.0',
    features: [
      'Personal Assistant (CEO 1:1)',
      'Team Bot (PSPL Internal)',
      'Client Bot (Customer-Facing)',
      'Natural Language Processing',
      'Task Management',
      'Calendar Integration',
      'CRM Sync'
    ]
  };
  
  res.json(status);
});

// Status endpoint for monitoring
router.get('/status', async (req, res) => {
  try {
    const healthCheck = {
      webhook: 'operational',
      botAI: whatsappBotAI.isConfigured() ? 'configured' : 'pending_setup',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      environment: {
        node_env: process.env.NODE_ENV,
        whatsapp_api_configured: !!process.env.WHATSAPP_API_KEY,
        whatsapp_phone_configured: !!process.env.WHATSAPP_BUSINESS_PHONE,
        database_configured: !!process.env.DATABASE_URL
      }
    };
    
    res.json(healthCheck);
  } catch (error) {
    console.error('Error in status check:', error);
    res.status(500).json({ error: 'Status check failed' });
  }
});

export default router;