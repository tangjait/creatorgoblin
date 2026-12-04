# Security

Passwords and API tokens do not belong in git. Production values live in Cloudflare. CI values live in GitHub Actions secrets. Local values live in an untracked `.dev.vars`.

## What is checked automatically

- A pre-commit hook runs gitleaks on the staged patch (`scripts/gitleaks.sh`).
- GitHub Actions runs gitleaks on the full history for every pull request and every push to `main`.
- `commitlint` rejects commit messages that are not Conventional Commits.

## What to turn on in GitHub

These are repo settings. They are not stored in the code, and this project cannot flip them without admin API access that may not be available from a script.

1. Open https://github.com/tangjait/creatorgoblin/settings/security_analysis
2. Enable **Secret scanning**.
3. Enable **Push protection**.

Push protection blocks a push that contains a known token shape. The gitleaks check in CI is the same idea, run after the push.

Also, for `main`:

1. Open https://github.com/tangjait/creatorgoblin/settings/branches
2. Add a rule for `main`.
3. Require a pull request before merging.
4. Require the **check** status check to be green.
5. Do not allow force pushes.

## If a secret is pushed

1. Revoke it where it was issued (Meta, Cloudflare, Anthropic, GitHub).
2. Put the new value in with `wrangler secret put` or a GitHub Actions secret.
3. Remove it from the branch. History on `main` that already contains it needs a rewrite, and GitHub secret scanning will still have seen it. Rotating the credential is the part that matters.
