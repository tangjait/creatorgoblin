## What

Commit and secret safety for creatorgoblin.

- `.gitignore` covers `.env`, `.env.*`, `.dev.vars`, `.wrangler/`, `node_modules`, build output, and key or pem files. `.env.example` and `.dev.vars.example` stay, with blank values.
- gitleaks runs as a husky pre-commit hook and again in CI.
- CI installs, typechecks, tests, builds the studio, and runs gitleaks on every pull request and every push to `main`.
- Deploy is `workflow_dispatch` only. It reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from GitHub Actions secrets. It was not run.
- Conventional Commits via commitlint, a pull request template, and `CONTRIBUTING.md` (branch names, small commits, pull request into `main`, squash merge).
- `README` lists every secret and whether it lives in Cloudflare, GitHub Actions, or a local `.dev.vars`.

## How to check

- [ ] CI on this pull request is green, including gitleaks
- [ ] Secret scanning and push protection are on (see `SECURITY.md` if a setting still needs a click)
- [ ] `main` requires the CI check before merge
