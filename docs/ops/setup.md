# One-time setup

Things only the repository owner can do. Agents cannot, and cannot change this file. Do them in order after both setup pull requests are merged.

## 1. Claude GitHub App and token

1. Install the [Claude GitHub App](https://github.com/apps/claude) on this repository only.
2. Run `claude setup-token` on your computer. Save the result as the Actions secret `CLAUDE_CODE_OAUTH_TOKEN` (Settings → Secrets and variables → Actions). Never paste it anywhere else.

## 2. Labels

Create the labels `ready` (the engineer starts on it) and `needs-po` (an agent is blocked and hands back to the product owner).

## 3. Pull request settings

Settings → General → Pull requests: enable **Allow auto-merge** and **Allow squash merging**; optionally disable the other merge types and enable **Automatically delete head branches**.

## 4. Protect `main`

Settings → Rules → Rulesets → New branch ruleset, targeting the default branch:

- Require a pull request before merging, with 0 required approvals (you are the only human; GitHub does not let an author approve their own pull request).
- Require status checks to pass: `checks`, `e2e`, `review`, `path-guard`. Run each workflow once on a pull request first so GitHub knows the names.
- Block force pushes and deletion.
- Add yourself as the only bypass actor, or no one.

## 5. Environments

Settings → Environments:

- `dev`: deployment branches limited to `main`. No reviewers.
- `production`: deployment branches limited to `main`, **Required reviewers: you**. Leave "Prevent self-review" off, otherwise you cannot approve your own promotion. Environments with required reviewers are free here because the repository is public.

## 6. Actions hygiene for a public repository

Settings → Actions → General:

- Fork pull request workflows: **Require approval for all outside collaborators**.
- Workflow permissions: **Read repository contents** by default (each workflow asks for what it needs).

## 7. Dev server

The dev server pulls the image; GitHub holds no credentials for it.

1. After the first merge to `main`, find the package under your profile → Packages and make `voron-builder-poc` public. Otherwise log in on the server with a token that only has `read:packages`.
2. Create a dedicated user on the server for dev, with no access to other projects' files. Copy `docker/compose.dev.yml` there.
3. Run it: `docker compose -f compose.dev.yml up -d`. The app listens on `127.0.0.1:8081` only.
4. Pull new builds on a schedule, for example every 5 minutes: `docker compose -f compose.dev.yml pull -q && docker compose -f compose.dev.yml up -d`.
5. Put a reverse proxy with a login in front (for example Cloudflare Access, or basic auth) and serve it on its own hostname. Dev should not be open to everyone.

## 8. First run

File an issue from `docs/specs/0001-show-build-info.md`, labelled `ready` by you. Expect: the engineer opens a pull request, the checks run, the reviewer comments, and the pull request merges itself. If something fails, check the Actions tab; the likely first-run problems are the secret name, the app installation, and the required check names.

## 9. Promote to prd

Actions → Promote to prd → Run workflow, with the full commit SHA of a build you tested in dev. You approve the `production` environment, then the image is tagged `:prd`. There is no prd host yet, so this only re-tags until one is set up.
