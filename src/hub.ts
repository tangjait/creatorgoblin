// creatorgoblin's content store and the agent-sync API.
// The Instagram webhook, queue and console never call this. A bad token writes nothing.

import { role } from "./admin";
import type { Env } from "./setter";

const MAX_BODY = 200_000;
const SECTION = /^[a-z][a-z0-9_-]{0,31}$/;
const KEY = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/;

const STUDIO = /^\/(?:workflows|research|strategy|analytics|trends|formats|skills|tips|chat(?:\/[a-z]+)?)?$/;

type DocIn = { section?: unknown; key?: unknown; title?: unknown; body?: unknown; sample?: unknown };
type UpdateIn = { agent?: unknown; kind?: unknown; section?: unknown; title?: unknown; body?: unknown };

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function same(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  const n = Math.max(x.length, y.length);
  let diff = x.length === y.length ? 0 : 1;
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function bearer(req: Request): string {
  const h = req.headers.get("Authorization") ?? "";
  if (h.startsWith("Bearer ")) return h.slice(7).trim();
  return (req.headers.get("X-Agent-Token") ?? "").trim();
}

function authedAgent(req: Request, env: Env): Response | null {
  const token = env.AGENT_SYNC_TOKEN ?? "";
  if (!token) return json({ error: "AGENT_SYNC_TOKEN is not set on this Worker" }, 503);
  if (!bearer(req) || !same(bearer(req), token)) return json({ error: "unauthorized" }, 401);
  return null;
}

function clip(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s || s.length > max) return null;
  return s;
}

function asBody(v: unknown): string | null {
  if (v === undefined) return null;
  const raw = typeof v === "string" ? v : JSON.stringify(v);
  if (raw === undefined || raw.length > MAX_BODY) return null;
  return raw;
}

function sectionOf(v: unknown): string | null {
  const s = clip(v, 32);
  return s && SECTION.test(s) ? s : null;
}

function keyOf(v: unknown): string | null {
  const s = clip(v, 80);
  return s && KEY.test(s) ? s : null;
}

async function readJson(req: Request): Promise<unknown | Response> {
  const text = await req.text();
  if (text.length > MAX_BODY * 2) return json({ error: "body too large" }, 413);
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return json({ error: "body must be JSON" }, 400);
  }
}

async function upsertDoc(env: Env, doc: DocIn, source: string, now: number): Promise<Response | { section: string; key: string }> {
  const section = sectionOf(doc.section);
  const key = keyOf(doc.key);
  const body = asBody(doc.body);
  if (!section || !key || body === null) return json({ error: "document needs section, key and body" }, 400);
  const title = doc.title == null ? null : clip(doc.title, 200);
  if (doc.title != null && title === null) return json({ error: "title is too long" }, 400);
  const sample = doc.sample === true ? 1 : 0;
  await env.DB.prepare(
    `INSERT INTO hub_documents (section, key, title, body, source, sample, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
     ON CONFLICT(section, key) DO UPDATE SET
       title = excluded.title, body = excluded.body, source = excluded.source,
       sample = excluded.sample, updated_at = excluded.updated_at`,
  )
    .bind(section, key, title, body, source, sample, now)
    .run();
  return { section, key };
}

async function insertUpdate(env: Env, row: UpdateIn, agent: string, now: number): Promise<Response | number> {
  const kind = clip(row.kind, 32) ?? "note";
  if (!/^[a-z][a-z0-9_-]{0,31}$/.test(kind)) return json({ error: "kind must be a short slug" }, 400);
  const section = row.section == null || row.section === "" ? null : sectionOf(row.section);
  if (row.section && !section) return json({ error: "section must be a short slug" }, 400);
  const title = row.title == null ? null : clip(row.title, 200);
  if (row.title != null && title === null) return json({ error: "title is too long" }, 400);
  const body = asBody(row.body ?? "");
  if (body === null) return json({ error: "update body is missing or too large" }, 400);
  const res = await env.DB.prepare(`INSERT INTO hub_updates (agent, kind, section, title, body, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
    .bind(agent, kind, section, title, body, now)
    .run();
  return res.meta?.changes ? now : now;
}

export async function goblinchatSummary(env: Env, now: number, days: number): Promise<Record<string, number>> {
  const since = now - days * 24 * 60 * 60 * 1000;
  const row = await env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM leads) AS contacts,
       (SELECT COUNT(*) FROM leads WHERE created_at >= ?1) AS new_contacts,
       (SELECT COUNT(*) FROM messages WHERE role = 'lead' AND created_at >= ?1) AS inbound,
       (SELECT COUNT(*) FROM flow_sends WHERE status = 'sent' AND created_at >= ?1) AS dm_sends,
       (SELECT COUNT(*) FROM comments WHERE trigger_id IS NOT NULL AND created_at >= ?1) AS keyword_hits,
       (SELECT COUNT(*) FROM triggers WHERE enabled = 1 AND deleted_at IS NULL) AS live_flows`,
  )
    .bind(since)
    .first<Record<string, number>>();
  const n = (k: string) => Number(row?.[k] ?? 0);
  return {
    days,
    contacts: n("contacts"),
    new_contacts: n("new_contacts"),
    inbound: n("inbound"),
    dm_sends: n("dm_sends"),
    keyword_hits: n("keyword_hits"),
    live_flows: n("live_flows"),
  };
}

async function listStore(env: Env, since: number) {
  const documents = (
    await env.DB.prepare(
      `SELECT section, key, title, body, source, sample, updated_at FROM hub_documents
       WHERE updated_at > ?1 ORDER BY updated_at DESC LIMIT 500`,
    )
      .bind(since)
      .all<{ section: string; key: string; title: string | null; body: string; source: string | null; sample: number; updated_at: number }>()
  ).results;
  const updates = (
    await env.DB.prepare(
      `SELECT id, agent, kind, section, title, body, created_at FROM hub_updates
       WHERE created_at > ?1 ORDER BY id DESC LIMIT 200`,
    )
      .bind(since)
      .all<{ id: number; agent: string; kind: string; section: string | null; title: string | null; body: string; created_at: number }>()
  ).results;
  return { documents, updates };
}

function wantsHtml(req: Request): boolean {
  return (req.headers.get("Accept") ?? "").includes("text/html");
}

async function asset(req: Request, env: Env): Promise<Response> {
  if (!env.ASSETS) return new Response("studio assets are not built", { status: 503 });
  return env.ASSETS.fetch(req);
}

async function studioHtml(req: Request, env: Env): Promise<Response> {
  const who = await role(req, env);
  if (who !== "admin") {
    const url = new URL(req.url);
    const next = `${url.pathname}${url.search}`;
    return Response.redirect(`${url.origin}/login?next=${encodeURIComponent(next)}`, 302);
  }
  if (!env.ASSETS) {
    return new Response("creatorgoblin studio is not built. From the repo: npm run build:web", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const index = await env.ASSETS.fetch(new Request(new URL("/index.html", req.url), req));
  const headers = new Headers(index.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(index.body, { status: index.status, headers });
}

async function api(req: Request, env: Env, pathname: string): Promise<Response> {
  const url = new URL(req.url);
  const now = Date.now();

  if (pathname === "/api/goblinchat/summary" && req.method === "GET") {
    if ((await role(req, env)) !== "admin" && authedAgent(req, env)) return authedAgent(req, env)!;
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days") ?? 7) || 7));
    try {
      return json({ live: true, source: "goblinchat", ...(await goblinchatSummary(env, now, days)) });
    } catch (e) {
      return json({ live: false, error: "goblinchat summary failed", detail: String(e).slice(0, 200) }, 500);
    }
  }

  if ((pathname === "/api/updates" || pathname === "/api/sync") && (req.method === "GET" || req.method === "POST")) {
    const denied = authedAgent(req, env);
    // The studio may also read with the admin session. Writes stay on the token.
    const admin = (await role(req, env)) === "admin";
    if (req.method === "GET") {
      if (!admin && denied) return denied;
    } else if (denied) return denied;
    if (req.method === "GET") {
      const since = Number(url.searchParams.get("since") ?? 0) || 0;
      const store = await listStore(env, since);
      return json({ now, ...store });
    }
    const parsed = await readJson(req);
    if (parsed instanceof Response) return parsed;
    const body = (parsed ?? {}) as UpdateIn & { document?: DocIn; documents?: DocIn[]; updates?: UpdateIn[]; agent?: unknown };
    const agent = clip(body.agent, 80);
    if (!agent) return json({ error: "agent is required" }, 400);
    if (pathname === "/api/updates") {
      const wrote = await insertUpdate(env, body, agent, now);
      if (wrote instanceof Response) return wrote;
      let document: { section: string; key: string } | null = null;
      if (body.document) {
        const saved = await upsertDoc(env, body.document, agent, now);
        if (saved instanceof Response) return saved;
        document = saved;
      }
      return json({ ok: true, now, document });
    }
    const documents = Array.isArray(body.documents) ? body.documents : [];
    const updates = Array.isArray(body.updates) ? body.updates : [];
    if (documents.length > 100 || updates.length > 100) return json({ error: "at most 100 documents and 100 updates per sync" }, 400);
    const saved: { section: string; key: string }[] = [];
    for (const doc of documents) {
      const one = await upsertDoc(env, doc, agent, now);
      if (one instanceof Response) return one;
      saved.push(one);
    }
    for (const row of updates) {
      const one = await insertUpdate(env, { ...row, agent }, agent, now);
      if (one instanceof Response) return one;
    }
    return json({ ok: true, now, documents: saved.length, updates: updates.length });
  }

  if (pathname === "/api/hub") {
    if ((await role(req, env)) !== "admin") return json({ error: "login required" }, 401);
    if (req.method === "GET") {
      const since = Number(url.searchParams.get("since") ?? 0) || 0;
      const store = await listStore(env, since);
      let goblinchat: Record<string, number> | { error: string } | null = null;
      try {
        goblinchat = await goblinchatSummary(env, now, 7);
      } catch (e) {
        goblinchat = { error: String(e).slice(0, 200) };
      }
      return json({ now, ...store, goblinchat });
    }
    if (req.method === "POST") {
      const parsed = await readJson(req);
      if (parsed instanceof Response) return parsed;
      const doc = (parsed ?? {}) as DocIn;
      const saved = await upsertDoc(env, doc, "tj", now);
      if (saved instanceof Response) return saved;
      return json({ ok: true, now, document: saved });
    }
  }

  return json({ error: "not found" }, 404);
}

// Null means "not a studio route" so the Worker keeps its old answer (usually "ok").
export async function handleHub(req: Request, env: Env): Promise<Response | null> {
  const { pathname } = new URL(req.url);
  if (pathname.startsWith("/assets/") || pathname === "/favicon.svg") return asset(req, env);
  if (pathname === "/api/updates" || pathname === "/api/sync" || pathname === "/api/hub" || pathname === "/api/goblinchat/summary") {
    return api(req, env, pathname);
  }
  if (req.method === "GET" && wantsHtml(req) && STUDIO.test(pathname)) return studioHtml(req, env);
  return null;
}
