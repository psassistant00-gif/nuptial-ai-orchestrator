const requiredProductionEnv = [
  "DATABASE_URL",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_ANON_KEY",
  "ALLOWED_EMAILS",
  "ADMIN_EMAILS",
] as const;

const optionalIntegrationEnv = [
  "ANTHROPIC_API_KEY",
  "HERMES_SERVICE_TOKEN",
  "ENABLE_HERMES_BRIDGE",
  "TELEGRAM_BOT_TOKEN_CEO",
  "TELEGRAM_BOT_TOKEN_TEAM",
  "TELEGRAM_BOT_TOKEN_CLIENT",
  "WHATSAPP_API_KEY",
  "WHATSAPP_PHONE_NUMBER_ID",
  "GOOGLE_SERVICE_ACCOUNT_KEY",
  "GOOGLE_SERVICE_ACCOUNT_JSON_BASE64",
] as const;

export function getEnvironmentStatus() {
  const required = requiredProductionEnv.map((name) => ({
    name,
    configured: Boolean(process.env[name]),
  }));

  const optional = optionalIntegrationEnv.map((name) => ({
    name,
    configured: Boolean(process.env[name]),
  }));

  const missingRequired = required
    .filter((item) => !item.configured)
    .map((item) => item.name);

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port: process.env.PORT || "5000",
    readyForProduction: missingRequired.length === 0,
    missingRequired,
    required,
    optional,
  };
}
