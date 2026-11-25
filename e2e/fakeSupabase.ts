/**
 * TEST-ONLY stand-in for Supabase Auth (GoTrue), covering exactly the endpoints this app uses:
 *   POST /auth/v1/token?grant_type=password|refresh_token   (staff sign-in, session refresh)
 *   POST /auth/v1/verify                                    (magic-link token_hash -> session)
 *   GET  /auth/v1/user                                      (server-side bearer validation)
 *   POST /auth/v1/logout
 *   POST /auth/v1/admin/generate_link                       (planner invites a couple)
 *
 * It is NOT Supabase. A passing run proves this app's flows against the GoTrue contract as modelled
 * here; it does not prove anything about a real Supabase project. Never run it outside tests.
 * Behaviour modelled on purpose: magic-link users start unconfirmed and become confirmed only by
 * verifying; link tokens are single use; unknown/used tokens fail.
 */
import http from "node:http";
import crypto from "node:crypto";

const SECRET = "fake-gotrue-jwt-secret";
const b64 = (o: object | Buffer) => Buffer.from(o instanceof Buffer ? o : JSON.stringify(o)).toString("base64url");
function sign(payload: object) {
  const head = b64({ alg: "HS256", typ: "JWT" });
  const body = b64(payload);
  return `${head}.${body}.${crypto.createHmac("sha256", SECRET).update(`${head}.${body}`).digest("base64url")}`;
}
function verifyJwt(tok: string): any | null {
  const [h, p, s] = tok.split(".");
  if (!h || !p || !s) return null;
  const good = crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url");
  if (good.length !== s.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(s))) return null;
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  return payload.exp * 1000 > Date.now() ? payload : null;
}

type FakeUser = {
  id: string; email: string; password?: string; email_confirmed_at: string | null;
  app_metadata: Record<string, unknown>; user_metadata: Record<string, unknown>;
};

export function startFakeSupabase(port: number, seedUsers: Array<{ email: string; password: string; role: string; name: string }>) {
  const users = new Map<string, FakeUser>();
  const linkTokens = new Map<string, string>(); // hashed_token -> email
  const refreshTokens = new Map<string, string>(); // refresh -> user id

  for (const u of seedUsers) {
    users.set(u.email, {
      id: crypto.randomUUID(), email: u.email, password: u.password, email_confirmed_at: new Date().toISOString(),
      app_metadata: { role: u.role, provider: "email" }, user_metadata: { name: u.name },
    });
  }

  const publicUser = (u: FakeUser) => ({
    id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.email_confirmed_at,
    app_metadata: u.app_metadata, user_metadata: u.user_metadata, created_at: new Date().toISOString(),
  });
  const session = (u: FakeUser) => {
    const now = Math.floor(Date.now() / 1000);
    const access = sign({ sub: u.id, email: u.email, aud: "authenticated", role: "authenticated", iat: now, exp: now + 3600 });
    const refresh = crypto.randomBytes(16).toString("hex");
    refreshTokens.set(refresh, u.id);
    return { access_token: access, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: refresh, user: publicUser(u) };
  };
  const byId = (id: string) => Array.from(users.values()).find((u) => u.id === id);

  const server = http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info, x-supabase-api-version");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
    const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);
    let raw = ""; for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : {};
    const send = (code: number, obj: object) => { res.writeHead(code, { "Content-Type": "application/json" }).end(JSON.stringify(obj)); };
    const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");

    try {
      if (url.pathname === "/auth/v1/token" && req.method === "POST") {
        const grant = url.searchParams.get("grant_type");
        if (grant === "password") {
          const u = users.get(String(body.email || "").toLowerCase());
          if (!u || u.password !== body.password) return send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
          return send(200, session(u));
        }
        if (grant === "refresh_token") {
          const id = refreshTokens.get(body.refresh_token); const u = id && byId(id);
          if (!u) return send(400, { code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" });
          refreshTokens.delete(body.refresh_token);
          return send(200, session(u));
        }
      }
      if (url.pathname === "/auth/v1/verify" && req.method === "POST") {
        const email = linkTokens.get(body.token_hash);
        if (!email) return send(403, { code: 403, error_code: "otp_expired", msg: "Email link is invalid or has expired" });
        linkTokens.delete(body.token_hash); // single use
        const u = users.get(email)!;
        u.email_confirmed_at = u.email_confirmed_at || new Date().toISOString();
        return send(200, session(u));
      }
      if (url.pathname === "/auth/v1/user" && req.method === "GET") {
        const claims = verifyJwt(bearer); const u = claims && byId(claims.sub);
        if (!u) return send(401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
        return send(200, publicUser(u));
      }
      if (url.pathname === "/auth/v1/logout") return res.writeHead(204).end();
      if (url.pathname === "/auth/v1/admin/generate_link" && req.method === "POST") {
        if (bearer !== "fake-service-role-key") return send(401, { code: 401, msg: "not admin" });
        const email = String(body.email || "").toLowerCase();
        if (!email) return send(422, { code: 422, msg: "email required" });
        let u = users.get(email);
        if (!u) { u = { id: crypto.randomUUID(), email, email_confirmed_at: null, app_metadata: { provider: "email" }, user_metadata: {} }; users.set(email, u); }
        const hashed = crypto.randomBytes(24).toString("hex");
        linkTokens.set(hashed, email);
        return send(200, {
          ...publicUser(u), action_link: `http://127.0.0.1:${port}/auth/v1/verify?token=${hashed}&type=magiclink`,
          email_otp: "123456", hashed_token: hashed, verification_type: "magiclink", redirect_to: "",
        });
      }
      send(404, { code: 404, msg: `fake supabase: no route ${req.method} ${url.pathname}` });
    } catch (e) {
      send(500, { code: 500, msg: String(e) });
    }
  });
  return new Promise<http.Server>((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

// Run directly: `tsx e2e/fakeSupabase.ts`
if (import.meta.url === `file://${process.argv[1]}`) {
  startFakeSupabase(54399, [{ email: "planner@pspl.test", password: "planner-pass-1", role: "admin", name: "Synthetic Planner" }])
    .then(() => console.log("[fake-supabase] listening on 54399 (TEST ONLY)"));
}
