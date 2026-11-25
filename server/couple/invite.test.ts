import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { storage } from "../storage";
import { createInviteRouter } from "./invite";

let weddingId: number;
let role = "wedding_planner_executive";
let app: express.Express;
let generated: Array<{ email: string; redirectTo: string }> = [];
let failNext = false;

beforeAll(async () => {
  process.env.PUBLIC_BASE_URL = "https://app.example.test/";
  const w = await storage.createWedding({
    title: "Invite Test", groomName: "G", brideName: "B", startDate: "2027-03-01", endDate: "2027-03-02", venue: "Jaipur", status: "planning",
  } as any);
  weddingId = w.id;

  app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.user = { id: "1", email: "planner@pspl.test", role }; next(); });
  app.use("/api/couple-invites", createInviteRouter(async (email, redirectTo) => {
    generated.push({ email, redirectTo });
    return failNext ? { error: "boom" } : { link: `https://supabase.test/verify?token=abc&email=${encodeURIComponent(email)}` };
  }));
});

const invite = (id: number | string, body: object) => request(app).post(`/api/couple-invites/${id}`).send(body);

describe("planner invites a couple", () => {
  it("creates the client profile, links the wedding and returns a sign-in link, sending nothing", async () => {
    const res = await invite(weddingId, { name: "Aditi Rao", email: " Aditi@Example.com " }).expect(201);
    expect(res.body.client).toMatchObject({ name: "Aditi Rao", email: "aditi@example.com" });
    expect(res.body.link).toContain("supabase.test");
    expect(res.body.whatsappText).toContain("Namaste Aditi");
    expect(generated.at(-1)).toEqual({ email: "aditi@example.com", redirectTo: "https://app.example.test/couple" });

    const wedding = await storage.getWedding(weddingId);
    const profile = await storage.getUserByEmail("aditi@example.com");
    expect(profile?.role).toBe("client");
    expect(wedding?.clientId).toBe(profile?.id);
    expect((await storage.getActivityLogsByWedding(weddingId)).some((l) => l.action === "couple.invited")).toBe(true);
  });

  it("is repeatable for the same couple (a fresh link) without duplicating the profile", async () => {
    const before = (await storage.getUserByEmail("aditi@example.com"))!.id;
    await invite(weddingId, { name: "Aditi Rao", email: "aditi@example.com" }).expect(201);
    expect((await storage.getUserByEmail("aditi@example.com"))!.id).toBe(before);
  });

  it("refuses to turn a staff account into a couple login", async () => {
    await storage.createUser({ username: "staff@pspl.test", email: "staff@pspl.test", name: "Staff", role: "wedding_planner_executive", password: "x" } as any);
    await invite(weddingId, { name: "Staff", email: "staff@pspl.test" }).expect(409);
  });

  it("will not silently swap a wedding's existing couple", async () => {
    await invite(weddingId, { name: "Someone Else", email: "else@example.com" }).expect(409);
    expect((await storage.getWedding(weddingId))?.clientId).toBe((await storage.getUserByEmail("aditi@example.com"))!.id);
  });

  it("validates input and the wedding", async () => {
    await invite(weddingId, { name: "", email: "x@example.com" }).expect(400);
    await invite(weddingId, { name: "X", email: "not-an-email" }).expect(400);
    await invite(weddingId, { name: "X", email: "x@example.com", role: "admin" }).expect(400);
    await invite(999999, { name: "X", email: "x@example.com" }).expect(404);
    await invite("abc", { name: "X", email: "x@example.com" }).expect(404);
  });

  it("reports a link-generation failure without hiding it, and needs PUBLIC_BASE_URL", async () => {
    const w = await storage.createWedding({ title: "Fail", groomName: "G", brideName: "B", startDate: "2027-03-01", endDate: "2027-03-02", venue: "X", status: "planning" } as any);
    failNext = true;
    await invite(w.id, { name: "F One", email: "fone@example.com" }).expect(502);
    failNext = false;
    const saved = process.env.PUBLIC_BASE_URL;
    delete process.env.PUBLIC_BASE_URL;
    await invite(w.id, { name: "F One", email: "fone@example.com" }).expect(503);
    process.env.PUBLIC_BASE_URL = saved;
  });

  it("is staff-only: a couple session cannot invite", async () => {
    role = "client";
    await invite(weddingId, { name: "X", email: "x@example.com" }).expect(403);
    role = "wedding_planner_executive";
  });
});
