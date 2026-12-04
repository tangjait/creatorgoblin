#!/usr/bin/env bash
# Local creatorgoblin. Builds the studio, applies schema + migrations to a
# throwaway D1 (no sample DMs), then `wrangler dev`. The live Worker is not touched.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm ci --no-audit --no-fund
[ -d web/node_modules ] || npm --prefix web install --no-audit --no-fund
npm run build:web
if [ ! -f wrangler.jsonc ]; then
  node scripts/setup.mjs prepare
fi
DB="$(node -e 'const fs=require("fs"); const m=fs.readFileSync("wrangler.jsonc","utf8").match(/"database_name":\s*"([^"]+)"/); if(!m) process.exit(1); console.log(m[1])')"
DIR=.wrangler/studio
if [ "${1:-}" = "--reset" ] || [ ! -f "$DIR/ready" ]; then
  rm -rf "$DIR"
  mkdir -p "$DIR"
  run() { npx wrangler d1 execute "$DB" --local --persist-to "$DIR" -y "$@" >/dev/null; }
  run --file schema.sql
  # Byte order, same as scripts/setup.mjs and the tests. A locale sort runs automations_2.sql
  # before automations.sql and the second file then names a column the first one adds.
  while IFS= read -r f; do run --file "$f"; done < <(node -e 'for (const f of require("fs").readdirSync("migrations").filter((x)=>x.endsWith(".sql")).sort()) console.log("migrations/"+f)')
  touch "$DIR/ready"
  echo "Local database is empty on purpose. Sample inbox numbers live only in scripts/preview.sh."
fi
if [ ! -f .dev.vars ]; then
  pw="$(openssl rand -hex 8)"
  token="$(openssl rand -hex 16)"
  cat > .dev.vars <<EOF
ADMIN_PASSWORD=${pw}
REVIEW_PASSWORD=$(openssl rand -hex 8)
INBOUND_SECRET=$(openssl rand -hex 16)
META_VERIFY_TOKEN=$(openssl rand -hex 16)
META_APP_SECRET=$(openssl rand -hex 16)
ANTHROPIC_API_KEY=
AGENT_SYNC_TOKEN=${token}
EOF
  echo "Created .dev.vars (gitignored)."
  echo "Studio password: ${pw}"
  echo "Agent token: ${token}"
fi
exec npx wrangler dev --local --ip 0.0.0.0 --port "${PORT:-44731}" --persist-to "$DIR"
