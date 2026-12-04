# Contributing

Work lands on `main` through a pull request. Squash merge, so the PR title is the commit that stays.

## Branches

Use a short name with a type prefix:

- `feat/inbox-filter`
- `fix/webhook-signature`
- `chore/ci`
- `docs/cutover`

Keep the branch to one change. Open the pull request against `main`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/). `commitlint` checks the message on commit.

```
feat: show keyword hits on the status page
fix: keep embed mode on the flow editor
chore: bump wrangler
```

Small commits. One concern each. The subject is imperative and under about 72 characters.

## Before you open the PR

```bash
npm test
npm run typecheck
npm run build:web
```

CI runs those, plus a gitleaks scan of the history, on every pull request and every push to `main`.

Do not commit `.env`, `.dev.vars`, `MY-SETUP.md`, keys, or pem files. See [SECURITY.md](SECURITY.md).

## Merge

Squash and merge once CI is green. Delete the branch after it lands.
