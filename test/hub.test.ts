import { describe, expect, it } from "vitest";
import { makeD1 } from "./d1shim";
import worker from "../src/index";
import type { Env } from "../src/setter";

const ctx = { waitUntil: () => {}, passThroughOnException: () => {} } as unknown as ExecutionContext;

function makeEnv(): Env {
  return {
    DB: makeD1(),
    ANTHROPIC_API_KEY: "test",
    MANYCHAT_API_KEY: "mc",
    INBOUND_SECRET: "s",
    ADMIN_PASSWORD: "pw",
    REVIEW_PASSWORD: "rv",
    AI: {} as Ai,
    SKOOL_LINK: "https://example.com/link",
    AUTOPILOT: "false",
    REPLY_DELAY_MIN_S: "0",
    REPLY_DELAY_MAX_S: "0",
    TRANSPORT: "meta",
    META_IG_APP_ID: "100000000000001",
    META_APP_SECRET: "appsecret",
    META_VERIFY_TOKEN: "vt",
    AGENT_SYNC_TOKEN: "sync-test-token",
  };
}

const auth = (token = "sync-test-token") => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });
const admin = () => ({ Authorization: `Basic ${btoa("me:pw")}` });

describe("agent sync", () => {
  it("rejects a missing or wrong token and never writes", async () => {
    const env = makeEnv();
    const body = JSON.stringify({ agent: "jev", kind: "status", title: "ranked", body: "12 ideas" });
    expect((await worker.fetch(new Request("https://x/api/updates", { method: "POST", body }), env, ctx)).status).toBe(401);
    expect((await worker.fetch(new Request("https://x/api/updates", { method: "POST", headers: auth("nope"), body }), env, ctx)).status).toBe(401);
    const rows = await env.DB.prepare(`SELECT COUNT(*) n FROM hub_updates`).first<{ n: number }>();
    expect(rows?.n).toBe(0);
  });

  it("stores an update and a document, then returns them on the pull", async () => {
    const env = makeEnv();
    const post = await worker.fetch(
      new Request("https://x/api/updates", {
        method: "POST",
        headers: auth(),
        body: JSON.stringify({
          agent: "jev",
          kind: "status",
          section: "research",
          title: "Weekly pass",
          body: "Ranked the pile.",
          document: { section: "research", key: "week-2026-12-01", title: "Week of Dec 1", body: { notes: "Creatine timing" }, sample: false },
        }),
      }),
      env,
      ctx,
    );
    expect(post.status).toBe(200);
    const pull = await worker.fetch(new Request("https://x/api/sync?since=0", { headers: auth() }), env, ctx);
    const data = (await pull.json()) as { documents: { key: string; sample: number; body: string }[]; updates: { title: string; agent: string }[] };
    expect(data.documents.map((d) => d.key)).toEqual(["week-2026-12-01"]);
    expect(data.documents[0].sample).toBe(0);
    expect(JSON.parse(data.documents[0].body)).toEqual({ notes: "Creatine timing" });
    expect(data.updates[0]).toMatchObject({ title: "Weekly pass", agent: "jev" });
  });

  it("keeps sample flags and accepts a daily batch", async () => {
    const env = makeEnv();
    const res = await worker.fetch(
      new Request("https://x/api/sync", {
        method: "POST",
        headers: { "X-Agent-Token": "sync-test-token", "Content-Type": "application/json" },
        body: JSON.stringify({
          agent: "daily",
          documents: [{ section: "analytics", key: "watch_time", title: "Watch time", body: { seconds: 12 }, sample: true }],
          updates: [{ kind: "metric", section: "analytics", title: "Sample chart", body: "not live" }],
        }),
      }),
      env,
      ctx,
    );
    expect(res.status).toBe(200);
    const row = await env.DB.prepare(`SELECT sample, body FROM hub_documents WHERE key = 'watch_time'`).first<{ sample: number; body: string }>();
    expect(row?.sample).toBe(1);
    expect(JSON.parse(row!.body)).toEqual({ seconds: 12 });
  });

  it("lets the studio read and write with the admin session, not the reviewer", async () => {
    const env = makeEnv();
    const denied = await worker.fetch(new Request("https://x/api/hub"), env, ctx);
    expect(denied.status).toBe(401);
    const reviewer = await worker.fetch(new Request("https://x/api/hub", { headers: { Authorization: `Basic ${btoa("me:rv")}` } }), env, ctx);
    expect(reviewer.status).toBe(401);
    const saved = await worker.fetch(
      new Request("https://x/api/hub", {
        method: "POST",
        headers: { ...admin(), "Content-Type": "application/json" },
        body: JSON.stringify({ section: "strategy", key: "board", title: "Board", body: { cards: [] } }),
      }),
      env,
      ctx,
    );
    expect(saved.status).toBe(200);
    const got = await worker.fetch(new Request("https://x/api/hub", { headers: admin() }), env, ctx);
    const data = (await got.json()) as { documents: { key: string }[]; goblinchat: { contacts: number; live: never } };
    expect(data.documents.map((d) => d.key)).toContain("board");
    expect(data.goblinchat.contacts).toBe(0);
  });

  it("counts real GoblinChat rows and leaves /meta alone", async () => {
    const env = makeEnv();
    const now = Date.now();
    await env.DB.prepare(`INSERT INTO leads (subscriber_id, created_at) VALUES ('1', ?1)`).bind(now).run();
    await env.DB.prepare(`INSERT INTO triggers (keyword, dm, enabled, created_at) VALUES ('HOOK', 'x', 1, 1)`).run();
    await env.DB.prepare(`INSERT INTO comments (comment_id, subscriber_id, text, trigger_id, status, created_at) VALUES ('c1', '1', 'HOOK', 1, 'sent', ?1)`).bind(now).run();
    const res = await worker.fetch(new Request("https://x/api/goblinchat/summary?days=7", { headers: admin() }), env, ctx);
    const data = (await res.json()) as { live: boolean; contacts: number; keyword_hits: number; live_flows: number };
    expect(data.live).toBe(true);
    expect(data.contacts).toBe(1);
    expect(data.keyword_hits).toBe(1);
    expect(data.live_flows).toBe(1);
    const meta = await worker.fetch(new Request("https://x/meta"), env, ctx);
    expect(meta.status).toBe(403);
    const probe = await worker.fetch(new Request("https://x/"), env, ctx);
    expect(await probe.text()).toBe("ok");
  });

  it("sends a browser to the studio only after login, and only back to a same-origin path", async () => {
    const env = makeEnv();
    const anon = await worker.fetch(new Request("https://x/workflows", { headers: { Accept: "text/html" } }), env, ctx);
    expect(anon.status).toBe(302);
    expect(anon.headers.get("Location")).toBe("https://x/login?next=%2Fworkflows");
    const bad = await worker.fetch(
      new Request("https://x/login", { method: "POST", body: new URLSearchParams({ password: "pw" }), headers: { "Content-Type": "application/x-www-form-urlencoded" } }),
      env,
      ctx,
    );
    expect(bad.headers.get("Location")).toBe("https://x/admin/dashboard");
    const next = await worker.fetch(
      new Request("https://x/login?next=https://evil.example", {
        method: "POST",
        body: new URLSearchParams({ password: "pw" }),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }),
      env,
      ctx,
    );
    expect(next.headers.get("Location")).toBe("https://x/admin/dashboard");
    const ok = await worker.fetch(
      new Request("https://x/login?next=%2Fstrategy", {
        method: "POST",
        body: new URLSearchParams({ password: "pw" }),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }),
      env,
      ctx,
    );
    expect(ok.headers.get("Location")).toBe("https://x/strategy");
  });
});
