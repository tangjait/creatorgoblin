# Security

Passwords and API tokens do not belong in git. Production values live in Cloudflare. CI values live in GitHub Actions secrets. Local values live in an untracked `.dev.vars`.

## What is checked automatically

- A pre-commit hook runs gitleaks on the staged patch (`scripts/gitleaks.sh`).
- GitHub Actions runs gitleaks on the full history for every pull request and every push to `main`.
- `commitlint` rejects commit messages that are not Conventional Commits.

## What to turn on in GitHub

Secret scanning and push protection are already enabled on this public repo. Confirm them here if you want to see the switches: https://github.com/tangjait/creatorgoblin/settings/security_analysis

Push protection blocks a push that contains a known token shape. The gitleaks check in CI is the same idea, run after the push.

The credential this project can use for git push cannot change branch rules. For `main`:

1. Open the setup pull request and let CI finish once, so the check exists.
2. Open https://github.com/tangjait/creatorgoblin/settings/branches
3. Add a rule for `main`.
4. Require a pull request before merging. Approving reviews are optional. You are the only writer.
5. Require the status check `check` (shown as `CI / check`) to be green.
6. Do not allow force pushes.
7. Under https://github.com/tangjait/creatorgoblin/settings, allow squash merges. Squash is the merge this repo uses.

## If a secret is pushed

1. Revoke it where it was issued (Meta, Cloudflare, Anthropic, GitHub).
2. Put the new value in with `wrangler secret put` or a GitHub Actions secret.
3. Remove it from the branch. History on `main` that already contains it needs a rewrite, and GitHub secret scanning will still have seen it. Rotating the credential is the part that matters.
