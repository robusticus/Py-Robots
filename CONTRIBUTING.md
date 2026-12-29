# Contributing to Py-Robots

For a bug, include the revision, platform, expected result and a minimal
example. For inconsistent battles, include the game version, stock opponents
and layout seed. Use [private reporting](SECURITY.md) for vulnerabilities.
Discuss changes to game balance, strategy APIs or replay formats before
starting a large pull request.

## Develop locally

1. Fork the repository and create a branch from `main`.
2. Follow the [local setup](README.md#wsl2-and-local-supabase). Work in the
   active Linux checkout. Use Node.js 24, Python 3.12 and `npm ci`.
3. Use local Supabase and Mailpit. Keep credentials in ignored local files.
   Use fictional players and synthetic data in fixtures.
4. Run `npm test` in Linux with nsjail installed. For changes to email or
   authentication, also run `node tests/test-auth-mailpit.cjs` with the
   local stack running. Report any skipped checks.

## Prepare a pull request

- Keep changes focused. Use four spaces and follow the surrounding style.
  Add a brief purpose comment to new source files and a regression test for fixes.
- Keep SQL in the database layer, bind values and review runtime grants
  for new tables. Keep sandbox and authorization checks enabled.
- Edit source files first. Follow the [viewer build instructions](README.md#game-and-replay-versions)
  for bundled changes. Preserve archived viewers. Rebuild the SDK with
  `python3 tools/build-sdk.py` after changing packaged files.
- Review `git diff --cached` and `git status --short`. Exclude private
  strategies, model submissions, credentials, mail, database dumps and logs.
- Explain the change, its tests and any migration steps. Include a sanitized
  screenshot for UI changes.

Submit only work you have permission to contribute. Software contributions
are offered under the [MIT License](LICENSE). You retain your copyright.
For visual assets, state the creator, source and licensing terms and discuss
permission before submitting. See [artwork and branding](ARTWORK.md).
