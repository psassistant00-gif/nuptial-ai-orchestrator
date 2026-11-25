import "./loadEnv";
import express, { type Request, Response, NextFunction } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

// Express 4 does not catch rejected promises from async route handlers; on Node 15+ that would
// terminate the whole process (one bad query = outage for every couple and guest). Log and keep serving.
process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason instanceof Error ? reason.stack || reason.message : reason);
});

const app = express();
const isDevelopment = process.env.NODE_ENV === "development";

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      // CSP_CONNECT_SRC_EXTRA: space-separated origins, e.g. a Supabase custom domain.
      connectSrc: ["'self'", "https://*.supabase.co", "https://api.telegram.org", "ws:", "wss:", ...(process.env.CSP_CONNECT_SRC_EXTRA || "").split(/\s+/).filter(Boolean)],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
      frameAncestors: isDevelopment ? ["*"] : ["'self'"],
      upgradeInsecureRequests: isDevelopment ? null : [],
    },
  },
  hsts: isDevelopment ? false : {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  frameguard: isDevelopment ? false : { action: "sameorigin" },
  crossOriginOpenerPolicy: isDevelopment ? false : undefined,
  crossOriginResourcePolicy: isDevelopment ? false : undefined,
  originAgentCluster: isDevelopment ? false : undefined,
}));

// Rate limiting (more permissive for development)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased limit for development
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for static assets and health checks
    return req.url.startsWith('/api/health') ||
           req.url.startsWith('/assets/') ||
           req.url.startsWith('/@vite/') ||
           req.url.startsWith('/node_modules/') ||
           // Dev only: Vite serves hundreds of /src/* modules per page load.
           (isDevelopment && (req.url.startsWith('/src/') || req.url.startsWith('/@') || req.url.startsWith('/shared/'))) ||
           // Guest Experience: a whole wedding shares one venue/hotel Wi-Fi IP, so a per-IP
           // cap would lock guests out. These routes use per-token limits instead.
           (process.env.ENABLE_GUEST_EXPERIENCE === 'true' &&
             (req.url.startsWith('/api/g/') || req.url.startsWith('/api/ge/files/')));
  }
});
app.use(limiter);

// Body parsing with size limits
// Body limits: 1 MB everywhere (bounds memory use during validation), 10 MB only for guest photo upload.
// body-parser skips a request already parsed, so the larger parser must be registered first.
app.use('/api/g/:token/photos', express.json({ limit: '10mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Log redaction for sensitive data
function sanitizeLogData(data: any): any {
  if (!data || typeof data !== 'object') return data;
  
  const sensitiveKeys = ['password', 'token', 'authorization', 'cookie', 'set-cookie', 'email', 'phone', 'secret'];
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeLogData(item));
  }
  
  const sanitized = { ...data };
  for (const key in sanitized) {
    if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof sanitized[key] === 'object') {
      sanitized[key] = sanitizeLogData(sanitized[key]);
    }
  }
  return sanitized;
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      // Guest links carry a credential in the path, and Guest Experience responses hold
      // personal data and raw links, so redact the token and never log those bodies.
      const isGuestExperience = path.startsWith("/api/g/") || path.startsWith("/api/ge/");
      const loggedPath = path.replace(/^\/api\/g\/[A-Za-z0-9_-]{20,}/, "/api/g/[token]");
      let logLine = `${req.method} ${loggedPath} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && !isGuestExperience) {
        const sanitizedResponse = sanitizeLogData(capturedJsonResponse);
        logLine += ` :: ${JSON.stringify(sanitizedResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  if (process.env.VITE_ENABLE_LABS === "true" || process.env.ENABLE_LABS === "true") {
    const { reminderService } = await import("./services/reminders");
    reminderService.start();
  }
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // Add static routes for Google OAuth compliance pages
  app.get('/privacy', (_req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Privacy Policy - PSPL Weddings</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
    h1 { color: #333; }
  </style>
</head>
<body>
  <h1>Privacy Policy</h1>
  <p>At PSPL Weddings, we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, and safeguard your information when you use our services.</p>
  
  <h2>Information We Collect</h2>
  <p>We may collect personal details such as your name, email address, contact information, and event preferences when you interact with our website or app.</p>
  
  <h2>How We Use Your Information</h2>
  <ul>
    <li>To provide and improve our services</li>
    <li>To personalize your user experience</li>
    <li>To communicate updates, offers, or important notices</li>
    <li>To comply with legal obligations</li>
  </ul>

  <h2>Data Security</h2>
  <p>We implement appropriate technical and organizational measures to protect your data against unauthorized access, loss, or misuse.</p>

  <h2>Your Rights</h2>
  <p>You may request access, correction, or deletion of your personal information at any time by contacting us.</p>

  <h2>Contact Us</h2>
  <p>If you have any questions about this Privacy Policy, please contact us at <strong>psassistant00@gmail.com</strong>.</p>
</body>
</html>`);
  });

  app.get('/terms', (_req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Terms of Service - PSPL Weddings</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
    h1 { color: #333; }
  </style>
</head>
<body>
  <h1>Terms of Service</h1>
  <p>Welcome to PSPL Weddings. By using our website, app, and services, you agree to the following terms and conditions.</p>
  
  <h2>Use of Services</h2>
  <p>You agree to use our services only for lawful purposes and in accordance with these Terms.</p>
  
  <h2>Intellectual Property</h2>
  <p>All content, branding, and materials on this site are the property of PSPL Weddings. You may not use them without permission.</p>
  
  <h2>Limitation of Liability</h2>
  <p>PSPL Weddings is not responsible for any damages or losses arising from the use of our services or website.</p>
  
  <h2>Changes to Terms</h2>
  <p>We reserve the right to modify these Terms of Service at any time. Updates will be posted on this page.</p>
  
  <h2>Contact Us</h2>
  <p>If you have any questions about these Terms, please contact us at <strong>psassistant00@gmail.com</strong>.</p>
</body>
</html>`);
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Serve both the API and the client from one port.
  const port = Number(process.env.PORT) || (isDevelopment ? 5051 : 5000);
  const host = process.env.HOST || (isDevelopment ? "127.0.0.1" : "0.0.0.0");
  const listenOptions = { port, host };

  server.listen(listenOptions, () => {
    log(`serving on http://${host}:${port}`);
  });
})();
