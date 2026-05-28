// @ts-nocheck
import { Telegraf } from 'telegraf';

interface TelegramBotConfig {
  token: string;
  name: string;
  chatId?: string;
}

class TelegramBotClient {
  private bots: Map<string, Telegraf> = new Map();
  private configs: Map<string, TelegramBotConfig> = new Map();

  constructor() {
    this.initializeBots();
  }

  private initializeBots() {
    const botConfigs = [
      {
        name: 'ceo',
        token: process.env.TELEGRAM_BOT_TOKEN_CEO,
        chatId: process.env.TELEGRAM_CEO_CHAT_ID
      },
      {
        name: 'team',
        token: process.env.TELEGRAM_BOT_TOKEN_TEAM,
        chatId: process.env.TELEGRAM_TEAM_GROUP_ID
      },
      {
        name: 'client',
        token: process.env.TELEGRAM_BOT_TOKEN_CLIENT,
        chatId: process.env.TELEGRAM_CLIENT_CHAT_ID
      }
    ];

    for (const config of botConfigs) {
      if (config.token) {
        try {
          const bot = new Telegraf(config.token);
          this.bots.set(config.name, bot);
          this.configs.set(config.name, config);
          console.log(`✅ ${config.name.toUpperCase()} Telegram bot initialized`);
        } catch (error) {
          console.error(`❌ Failed to initialize ${config.name} bot:`, error);
        }
      } else {
        console.warn(`⚠️ ${config.name.toUpperCase()} bot token not found`);
      }
    }
  }

  getBot(botName: string): Telegraf | undefined {
    return this.bots.get(botName);
  }

  getBotConfig(botName: string): TelegramBotConfig | undefined {
    return this.configs.get(botName);
  }

  isConfigured(botName: string): boolean {
    return this.bots.has(botName);
  }

  async sendMessage(botName: string, chatId: string | number, message: string, options?: any) {
    const bot = this.getBot(botName);
    if (!bot) {
      throw new Error(`Bot ${botName} not configured`);
    }

    try {
      return await bot.telegram.sendMessage(chatId, message, {
        parse_mode: 'Markdown',
        ...options
      });
    } catch (error) {
      console.error(`Failed to send message via ${botName} bot:`, error);
      throw error;
    }
  }

  async sendToDefaultChat(botName: string, message: string, options?: any) {
    const config = this.getBotConfig(botName);
    if (!config?.chatId) {
      throw new Error(`Default chat ID not configured for ${botName} bot`);
    }

    return this.sendMessage(botName, config.chatId, message, options);
  }

  getActiveBots(): string[] {
    return Array.from(this.bots.keys());
  }

  getStatus() {
    const status: Record<string, any> = {};
    
    for (const [name, bot] of this.bots) {
      const config = this.configs.get(name);
      status[name] = {
        configured: true,
        hasToken: !!config?.token,
        hasDefaultChat: !!config?.chatId,
        botInfo: bot.botInfo || null
      };
    }

    return status;
  }
}

export const telegramClient = new TelegramBotClient();
export { TelegramBotClient };