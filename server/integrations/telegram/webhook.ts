// @ts-nocheck
import express from 'express';
import { Telegraf } from 'telegraf';
import { telegramClient } from './telegramClient';
import { ceoBotRouter } from './routers/ceoBot';
import { teamBotRouter } from './routers/teamBot';
import { clientBotRouter } from './routers/clientBot';

const router = express.Router();

// Store bot instances for webhook processing
const botRouters = {
  ceo: ceoBotRouter,
  team: teamBotRouter,
  client: clientBotRouter
};

// Webhook endpoint for each bot
router.post('/webhook/:botType', async (req, res) => {
  const { botType } = req.params;
  
  if (!['ceo', 'team', 'client'].includes(botType)) {
    return res.status(400).json({ error: 'Invalid bot type' });
  }

  try {
    const bot = telegramClient.getBot(botType);
    if (!bot) {
      return res.status(404).json({ error: `${botType} bot not configured` });
    }

    // Process the webhook update
    await bot.handleUpdate(req.body);
    
    // Log the webhook activity
    console.log(`📨 ${botType.toUpperCase()} bot webhook processed`);
    
    res.sendStatus(200);
  } catch (error) {
    console.error(`Webhook error for ${botType} bot:`, error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Setup webhook handlers for each bot type
function setupBotHandlers() {
  const bots = ['ceo', 'team', 'client'];
  
  for (const botType of bots) {
    const bot = telegramClient.getBot(botType);
    if (!bot) continue;

    const router = botRouters[botType as keyof typeof botRouters];
    
    // Handle all text messages
    bot.on('text', async (ctx) => {
      try {
        const text = ctx.message.text;
        const chatId = ctx.chat?.id;
        const username = ctx.from?.username || 'Unknown';
        
        // Log all messages for admin review
        console.log(`📝 ${botType.toUpperCase()} | ${username} (${chatId}): ${text}`);
        
        // Rate limiting check
        if (await isRateLimited(chatId)) {
          await ctx.reply('⏳ Please wait a moment before sending another message.');
          return;
        }
        
        // Parse command or treat as free text
        if (text.startsWith('/')) {
          const [command, ...args] = text.split(' ');
          await router.handleCommand(ctx, command, args);
        } else {
          await router.handleCommand(ctx, 'free_text', [text]);
        }
        
        // Update rate limiting
        await updateRateLimit(chatId);
        
      } catch (error) {
        console.error(`${botType} bot message handling error:`, error);
        await ctx.reply('Something went wrong. Please try again or contact support.');
      }
    });

    // Handle other message types
    bot.on('photo', async (ctx) => {
      await ctx.reply('📸 Photo received! Our team will review and respond shortly.');
    });

    bot.on('voice', async (ctx) => {
      await ctx.reply('🎤 Voice message received! We\'ll get back to you soon.');
    });

    bot.on('document', async (ctx) => {
      await ctx.reply('📄 Document received! Thank you for sharing.');
    });

    // Error handling
    bot.catch((err, ctx) => {
      console.error(`${botType} bot error:`, err);
      if (ctx.reply) {
        ctx.reply('⚠️ Technical issue detected. Please contact support if this persists.');
      }
    });

    console.log(`✅ ${botType.toUpperCase()} bot handlers configured`);
  }
}

// Rate limiting storage (in production, use Redis or database)
const rateLimitStore = new Map<string | number, { count: number; resetTime: number }>();

async function isRateLimited(chatId: string | number | undefined): Promise<boolean> {
  if (!chatId) return false;
  
  const now = Date.now();
  const limit = rateLimitStore.get(chatId);
  
  if (!limit || now > limit.resetTime) {
    return false;
  }
  
  return limit.count >= 10; // 10 messages per minute
}

async function updateRateLimit(chatId: string | number | undefined) {
  if (!chatId) return;
  
  const now = Date.now();
  const resetTime = now + 60000; // 1 minute window
  const existing = rateLimitStore.get(chatId);
  
  if (!existing || now > existing.resetTime) {
    rateLimitStore.set(chatId, { count: 1, resetTime });
  } else {
    existing.count++;
  }
}

// Health check endpoint
router.get('/health', (req, res) => {
  const status = telegramClient.getStatus();
  const health = {
    ok: true,
    timestamp: new Date().toISOString(),
    bots: status,
    activeBots: telegramClient.getActiveBots(),
    environment: {
      hasTokens: {
        ceo: !!process.env.TELEGRAM_BOT_TOKEN_CEO,
        team: !!process.env.TELEGRAM_BOT_TOKEN_TEAM,  
        client: !!process.env.TELEGRAM_BOT_TOKEN_CLIENT
      },
      hasChatIds: {
        ceo: !!process.env.TELEGRAM_CEO_CHAT_ID,
        team: !!process.env.TELEGRAM_TEAM_GROUP_ID
      }
    }
  };
  
  res.json(health);
});

// Set webhooks endpoint for development
router.post('/set-webhooks', async (req, res) => {
  const baseUrl = process.env.APP_BASE_URL || 'https://your-domain.com';
  const results: any = {};
  
  for (const botType of ['ceo', 'team', 'client']) {
    const bot = telegramClient.getBot(botType);
    if (bot) {
      try {
        const webhookUrl = `${baseUrl}/api/telegram/webhook/${botType}`;
        await bot.telegram.setWebhook(webhookUrl);
        results[botType] = { success: true, url: webhookUrl };
        console.log(`🔗 ${botType.toUpperCase()} webhook set: ${webhookUrl}`);
      } catch (error) {
        results[botType] = { success: false, error: error.message };
      }
    } else {
      results[botType] = { success: false, error: 'Bot not configured' };
    }
  }
  
  res.json({ webhooks: results });
});

// Initialize bot handlers
setupBotHandlers();

export default router;