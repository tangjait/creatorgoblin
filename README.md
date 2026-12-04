# creatorgoblin

The studio for TJ's content operation: TriggerGoblin (AI content and ads for fitness and health apps), plus the reel pages @goblinprotein and @tjkaizen.

One Cloudflare Worker. The React studio is the shell. GoblinChat, the Instagram DM automation, stays inside it: same webhook, same queue, same D1 database, same Durable Object. The console is restyled and framed by the studio instead of living as a separate site.

GoblinChat is [FewChat](https://github.com/jasonc00person/fewchat) `5633d16` (2026-12-03), MIT, plus the production edits from the live tree: picture messages, the email wait, `APP_NAME`, the line-drawing goblin, and `public/profile.jpg`. The engine docs are in [docs/GOBLINCHAT.md](docs/GOBLINCHAT.md), [SETUP.md](SETUP.md) and [CLAUDE.md](CLAUDE.md). This README is the studio and the cutover. `fewchat.config.json` is the live install (Worker `fewchat`, D1, Meta app, @tjkaizen).

## Why one Worker

A second service would be another bill, and a proxy in front of the live Worker would be another hop on the webhook. The DM path is the existing `fetch` / `queue` / `scheduled` handlers. New work is additive:

- Studio routes and `POST /api/updates` live in `src/hub.ts`. They run only after `/meta`, `/l/`, `/auth`, `/admin` and the rest of the GoblinChat router have had their say. A request the studio does not recognize still answers `ok`, which is what `GET /` has always answered to a probe that does not want HTML.
- `migrations/hub.sql` creates two tables. It does not alter a DM table.
- The studio UI is a Vite build in `web/dist`, bound as `ASSETS` with `run_worker_first`, so a missing file cannot swallow `/meta`.
- GoblinChat pages (`/admin/dashboard`, automations, the flow editor, inbox, contacts, AI, settings) still render on the server. `?embed=1` hides their sidebar. The studio draws one nav and loads the page in a same-origin frame, so the editor, the inbox websocket and the password session keep working.

Rewriting the flow editor in React would have put the live automations behind a new UI. Embedding the existing pages, restyled to the same moss-and-gold tokens, keeps the sends on the code that already sends them.

The Worker name stays `fewchat`. That is the name Meta's webhook already calls (`https://fewchat.triggergoblin.workers.dev/meta`). Renaming it would change the URL and stop DMs until Meta was updated.

## Run it locally

Node 22 or newer.

```bash
npm ci
bash scripts/studio.sh
```

That builds the studio, applies `schema.sql` and `migrations/` to a throwaway local D1 (no sample DMs), and runs `wrangler dev` on port **44731**.

Open http://127.0.0.1:44731 and log in with `ADMIN_PASSWORD` from `.dev.vars`. If that file is missing, the script creates it with random local values and prints the password. Copy `.dev.vars.example` when you want to fill the values yourself. A local database starts empty, so GoblinChat counts are real zeros, not a demo inbox. `bash scripts/preview.sh` still builds a separate sample console, in its own database, and those numbers are sample.

```bash
npm test          # vitest, including the agent-sync tests
npm run typecheck
```

## The studio

| Section | What it holds |
| --- | --- |
| Status | In progress, up next, posts from agents |
| Workflows | The ideas loop: weekly pass, Jev ranks, TJ picks, 30 minutes of research, three lines, TJ writes, analyst audit, film the hook first (3–5 takes), 24h check, 7d check |
| Research | Notes agents file. Empty until they do |
| Strategy | Backlog and week. Drag a card. Nothing is seeded |
| Analytics | Watch time, views, sends when an agent posts them. GoblinChat counts are queried live. The chart is labeled sample and is not stored |
| Trends | Forecasts an agent filed. Empty until then |
| Formats | Format shapes (hook, build-up with mini-hooks, payoff) and an audit. It does not write script wording |
| Skills | The bench, plus anything an agent reports |
| Tips | How the loop is run |
| GoblinChat | Dashboard, flows, editor, inbox, contacts, AI, settings |

A badge that says **Sample** is on a document an agent marked `"sample": true`. Zeros in GoblinChat are zeros.

## Agent sync

Set `AGENT_SYNC_TOKEN` (below). The token can write the studio store. It cannot send an Instagram DM, and it is not the admin password.

`section` is a short slug: `research`, `strategy`, `analytics`, `trends`, `formats`, `skills`, `tips`, `workflows`, `home`. `key` is a stable id so a later post updates the same document. `kind` is a short slug such as `status`, `note`, or `metric`. Set `"sample": true` when the body is an example. The studio will badge it.

One update, and optionally one document:

```bash
curl -sS -X POST "$ORIGIN/api/updates" \
  -H "Authorization: Bearer $AGENT_SYNC_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "agent": "jev",
    "kind": "status",
    "section": "research",
    "title": "Weekly pass",
    "body": "Ranked the pile.",
    "document": {
      "section": "research",
      "key": "week-2026-12-01",
      "title": "Week of Dec 1",
      "body": { "notes": "What the half hour actually found" },
      "sample": false
    }
  }'
```

`X-Agent-Token: $AGENT_SYNC_TOKEN` works in place of the bearer header.

A daily batch. Documents upsert on `(section, key)`. Updates append.

```bash
curl -sS -X POST "$ORIGIN/api/sync" \
  -H "Authorization: Bearer $AGENT_SYNC_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "agent": "daily",
    "documents": [
      {
        "section": "analytics",
        "key": "watch_time",
        "title": "Watch time",
        "body": { "value": "18s", "window": "7d", "account": "goblinprotein" },
        "sample": false
      }
    ],
    "updates": [
      { "kind": "metric", "section": "analytics", "title": "7d read", "body": "Watch time, views, sends posted." }
    ]
  }'
```

Pull everything newer than a timestamp (use `0` for a full pull). The response `now` is the cursor for the next pull.

```bash
curl -sS "$ORIGIN/api/sync?since=0" \
  -H "Authorization: Bearer $AGENT_SYNC_TOKEN"
```

`GET /api/updates?since=0` is the same pull. North-star keys the studio reads, when you choose to post them, are `analytics` / `watch_time`, `views`, and `sends`, with a `value` field. Workflow notes use `section: "workflows"` and `key` set to a step id: `ideas`, `rank`, `pick`, `research`, `structure`, `script`, `audit`, `film`, `h24`, `d7`.

`GET /api/goblinchat/summary?days=7` returns live counts (contacts, new contacts, inbound DMs, DM sends, keyword hits, live flows) for an admin session or the agent token. A missing token answers 401. If `AGENT_SYNC_TOKEN` is unset, agent calls answer 503 and write nothing.

## Secrets

Three places, and they do not overlap.

- **Production** lives in Cloudflare. Set each one with `npx wrangler secret put NAME`. `npm run setup` uploads whatever is filled in `.env`. `.env` is never committed.
- **CI deploy** uses two GitHub Actions secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The deploy workflow is manual (`workflow_dispatch`). It does not run on push.
- **Local** is an untracked `.dev.vars`, copied from `.dev.vars.example` (the example values are blank). `bash scripts/studio.sh` writes random local values if the file is missing.

| Name | Where | What it is |
| --- | --- | --- |
| `INBOUND_SECRET` | Cloudflare | `POST /manychat` |
| `ADMIN_PASSWORD` | Cloudflare, and `.dev.vars` locally | Console and studio login |
| `META_VERIFY_TOKEN` | Cloudflare | Meta webhook handshake |
| `META_APP_SECRET` | Cloudflare | Webhook signatures and the session cookie |
| `ANTHROPIC_API_KEY` | Cloudflare, optional | AI replies and photos |
| `ALERT_TOPIC` | Cloudflare, optional | ntfy topic |
| `SKOOL_AUTH_TOKEN` | Cloudflare, optional | Skool reads |
| `REVIEW_PASSWORD` | Cloudflare, optional | Read-only reviewer login |
| `MANYCHAT_API_KEY` | Cloudflare, optional | Only if Manychat still sends |
| `META_UNIFIED_APP_SECRET` | Cloudflare, optional | Only while moving between Meta logins |
| `AGENT_SYNC_TOKEN` | Cloudflare | `POST /api/updates` and `/api/sync`. `openssl rand -hex 32` |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions | Manual deploy workflow |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions | Manual deploy workflow |

Do not rotate the Cloudflare secrets as part of a code deploy. They are already on the live Worker, except `AGENT_SYNC_TOKEN`, which is new.

Bindings. The names stay. The assets binding is the only new one.

| Binding | What |
| --- | --- |
| `DB` | D1 database `fewchat` (the existing id) |
| `AI` | Workers AI, for voice notes |
| `SEND_QUEUE` | Queue `fewchat-send` |
| `LIVE` | Durable Object `LiveHub` (migration tag `v1`, do not add another) |
| `ASSETS` | `web/dist`, `run_worker_first` |

Vars, unchanged: `SKOOL_LINK`, `AUTOPILOT`, `REPLY_DELAY_MIN_S`, `REPLY_DELAY_MAX_S`, `TRANSPORT`, `TYPING`, `META_IG_APP_ID`, `META_LOGIN_CONFIG_ID`.

Cron stays every minute. The queue consumer is unchanged.

## Cutover, without stopping DMs

Do this from the machine that already deploys `fewchat`. Do not rename the Worker. Do not create a second D1. Do not edit the `v1` Durable Object migration.

The live GoblinChat tree is merged. Picture messages, the email wait, `APP_NAME`, the goblin mark, `public/profile.jpg`, and `fewchat.config.json` are in this repo. A deploy does not drop them. Diff once more only if the live Worker changed after the archive was taken.

1. Export the database. This is the rollback copy of the rows, not a substitute for a code rollback.

   ```bash
   npx wrangler d1 export fewchat --remote --output fewchat-backup.sql
   ```

2. `fewchat.config.json` in this repo is the live install. `npm run setup` rebuilds `wrangler.jsonc` and `src/brand.ts` from `templates/` and that file. Confirm the database id, the queue name `fewchat-send`, the Worker name `fewchat`, and the public URL are the ones Meta already calls.

3. Add the new secret. An empty token means agents cannot write. Existing secrets stay.

   ```bash
   openssl rand -hex 32
   npx wrangler secret put AGENT_SYNC_TOKEN
   ```

   Or put `AGENT_SYNC_TOKEN=` in `.env` and run `npm run setup`, which uploads secrets that are filled in.

4. Apply the new tables **first**. Old code ignores them. New code needs them. They are `CREATE TABLE IF NOT EXISTS`.

   ```bash
   npx wrangler d1 execute fewchat --remote --file migrations/hub.sql
   ```

5. Build and deploy. `npm run deploy` builds `web/dist` and then refuses to deploy while a `REPLACE_` marker is left, which is the existing setup check.

   ```bash
   npm test
   npm run deploy
   ```

   Cloudflare swaps the script when the upload finishes. Requests already running finish on the old isolate. `/meta` does not move.

6. Check, in this order. Send yourself a DM from a second account. Comment a live keyword on a post you can afford a DM on. `npx wrangler tail` should show the webhook answer `ok` and the send. Open `/admin/inbox` and the studio at `/`. `POST /api/updates` with the new token, then reload Status.

Rollback: Workers → `fewchat` → Deployments → roll back to the previous version. Leave the new tables. Do not delete D1, do not delete the queue, do not change the webhook URL in the Meta app. The previous script does not read `hub_documents`, so the extra tables are harmless.

`bash scripts/studio.sh` is local. It never talks to the remote database.

## Risks

- **One assets directory.** Flow pictures in `public/` are copied into `web/dist` at build time, because a Worker has a single assets binding. `run_worker_first` still lets `/meta` win. A path with a file extension that the router does not own is served from that build (`/profile.jpg`).
- **Source drift.** The archive is merged. The remaining risk is a live edit made after that archive. The studio files (`src/hub.ts`, `web/`, `migrations/hub.sql`) do not change sends.
- **A bug in the new router.** `/meta` is matched before the studio, and the test suite (332 tests, including webhook signatures and the new sync tests) is the check. A failed `npm run deploy` does not replace the live script.
- **Assets.** If `web/dist` is missing, wrangler fails before upload. The predeploy script builds it.
- **Durable Object.** Do not publish a new migration for `LiveHub`. A new class migration would drop the inbox sockets' object.
- **Session cookie.** Studio and GoblinChat share `dms_session`. The reviewer password can open `/admin` and cannot open the studio.
- **The token.** `AGENT_SYNC_TOKEN` writes research, strategy, and metrics. It does not call Instagram. Treat it as a secret anyway.
- **Embed.** `?embed=1` only hides the GoblinChat sidebar. Forms, the editor script, and the inbox socket are the existing ones.
- **Sample data.** `scripts/preview.sh` seeds a fake inbox in `.wrangler/preview`. The studio database is `.wrangler/studio` and starts empty. Do not point a screenshot of the preview at a client.
