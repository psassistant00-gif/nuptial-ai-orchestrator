import type { Express } from "express";

export function registerLabsRoutes(_app: Express) {
  // LABS are intentionally quarantined from default production routes.
  // Provider-backed WhatsApp/Telegram/AI routes can be reintroduced here behind explicit env flags.
}
