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

- `dev`: deployment branches limited to `main`. No reviewers. Holds the Cloudflare secrets from section 7.
- `production`: deployment branches limited to `main`, **Required reviewers: you**. Leave "Prevent self-review" off, otherwise you cannot approve your own promotion. Environments with required reviewers are free here because the repository is public.

## 6. Actions hygiene for a public repository

Settings → Actions → General:

- Fork pull request workflows: **Require approval for all outside collaborators**.
- Workflow permissions: **Read repository contents** by default (each workflow asks for what it needs).

## 7. Dev on Cloudflare Workers behind Cloudflare Access

Dev is the static app served by a Cloudflare Worker (static assets only), reachable only through Cloudflare Access: you log in with your email, the agents use a service token. The `deploy-dev` workflow deploys every merge to `main`; its `access-check` job proves the gate after each deploy and once a day. The image job still runs because Promote to prd re-tags that image. Why Workers and not Pages: `docs/adr/0004-dev-on-cloudflare-workers.md`.

### 7.1 Account, deploy token and first deploy

1. Create a free Cloudflare account. Open Workers & Pages once and pick the account's **workers.dev subdomain**. Note the **Account ID** (Workers & Pages overview).
2. Create an API token. Either Manage Account → API Tokens (account-owned, preferred for CI) or My Profile → API Tokens. Use the **Edit Cloudflare Workers** template, or a custom token with Account → **Workers Scripts** → **Edit**, Account → **Account Settings** → **Read**, User → **User Details** → **Read** and User → **Memberships** → **Read**. If the screen offers roles instead, pick **Workers → Editor**. Your account only, no zone permissions, no IP filter (GitHub runners change IPs); set an expiry if you like.
3. In GitHub, Settings → Environments → `dev` → add the environment secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Paste them only there.
4. Settings → Secrets and variables → Actions → **Variables** → add `WORKERS_SUBDOMAIN` with the subdomain from step 1 (only the part before `.workers.dev`).
5. Deploy once by hand so the Worker exists (PowerShell):
   ```powershell
   pnpm install
   pnpm --filter @voron-builder/web build
   cd apps/web
   pnpm exec wrangler login
   pnpm exec wrangler deploy
   ```
   Dev is then at `https://voron-builder-dev.<subdomain>.workers.dev`. Do step 7.2 straight away: until then it is public.

### 7.2 Access on the Worker

1. Zero Trust: on first use, choose a team name and the Free plan (it asks for payment details but does not charge).
2. Workers & Pages → `voron-builder-dev` → **Access** → Protect this Worker behind Access → **All traffic** (production and previews). Policy: allow **only your email**. Apply.
3. Zero Trust → Access controls → Service credentials → **Service Tokens** → create `agents`. Copy the Client ID and Client Secret at once; the secret is shown only once. Add them to the `dev` environment as `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`.
4. Zero Trust → Access controls → **Policies** → Add a policy: action **Service Auth** (set it first; the default Allow never matches a token), include **Service Token** → `agents`. Save.
5. Zero Trust → Access controls → **Applications** → the application for `voron-builder-dev` → Configure → Policies → **Select existing policies** → add the Service Auth policy. Keep your email policy.

### 7.3 Check

- Logged out, `https://voron-builder-dev.<subdomain>.workers.dev/` and `https://access-probe-voron-builder-dev.<subdomain>.workers.dev/` show the Cloudflare Access login.
- Your email lets you in; another address does not.
- The `access-check` job is green after each deploy and on its daily run. If it fails, treat dev as exposed until it is green again.

### 7.4 Retire the VPS dev container

Once the Worker works, stop it on the VPS (`docker compose -f compose.dev.yml down`) and remove its pull schedule.

## 8. First run

File an issue from `docs/specs/0001-show-build-info.md`, labelled `ready` by you. Expect: the engineer opens a pull request, the checks run, the reviewer comments, and the pull request merges itself. If something fails, check the Actions tab; the likely first-run problems are the secret name, the app installation, and the required check names.

## 9. Promote to prd

Actions → Promote to prd → Run workflow, with the full commit SHA of a build you tested in dev. You approve the `production` environment, then the image is tagged `:prd`. There is no prd host yet, so this only re-tags until one is set up.
