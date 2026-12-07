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

## 7. Dev on Cloudflare Pages behind Cloudflare Access

Dev is the static app on Cloudflare Pages, reachable only through Cloudflare Access: you log in with your email, the agents use a service token. The `deploy-dev` workflow deploys every merge to `main`; its `access-check` job proves the gate after each deploy and once a day. The image job still runs because Promote to prd re-tags that image.

### 7.1 Pages project and deploy token

1. Create a free Cloudflare account. Note the **Account ID** (shown on the account home page and in Workers & Pages).
2. Create the project for direct upload: Workers & Pages → Create → Pages → **Upload assets**, name it `vbt-dev`, upload any small folder once so the project exists. Or from a terminal: `npx wrangler pages project create vbt-dev --production-branch main`. Another name works too; then set the repository variable `PAGES_PROJECT` to it.
3. Create an API token: My Profile → API Tokens → Create Token → **Custom token**. Permission: Account → **Cloudflare Pages** → **Edit**, for your account only. No zone permissions.
4. In GitHub, Settings → Environments → `dev` → add the environment secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Paste them only there.

### 7.2 Access on the dev URLs

1. Workers & Pages → `vbt-dev` → Settings → General → **Enable access policy**. This protects preview URLs (`*.vbt-dev.pages.dev`) only.
2. To also protect `vbt-dev.pages.dev`, follow Cloudflare's Pages "Known issues → Enable Access on your `*.pages.dev` domain": Manage the policy → Access → Applications → the project → Configure → remove the `*` from the subdomain → save (rename the application if it complains). Then go back to Settings → General and **Enable access policy** again. You end up with two Access applications: one for `vbt-dev.pages.dev`, one for the previews.
3. In both applications the Allow policy includes **only your email** (login method: one-time PIN).
4. Zero Trust → Access controls → Service credentials → **Service Tokens** → create `agents`. Copy the Client ID and Client Secret at once; the secret is shown only once. Add them to the `dev` environment as `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`.
5. In both applications add a second policy: action **Service Auth**, include **Service Token** → `agents` (or a Service Token Tag you gave it).

### 7.3 Check

- Logged out, `https://vbt-dev.pages.dev/` and any `https://<anything>.vbt-dev.pages.dev/` show the Cloudflare Access login.
- Your email gets a code and lets you in; another address gets no code.
- The `access-check` job is green after each deploy and on its daily run. If it fails, treat dev as exposed until it is green again.

### 7.4 Retire the VPS dev container

Once Pages works, stop it on the VPS (`docker compose -f compose.dev.yml down`) and remove its pull schedule.

## 8. First run

File an issue from `docs/specs/0001-show-build-info.md`, labelled `ready` by you. Expect: the engineer opens a pull request, the checks run, the reviewer comments, and the pull request merges itself. If something fails, check the Actions tab; the likely first-run problems are the secret name, the app installation, and the required check names.

## 9. Promote to prd

Actions → Promote to prd → Run workflow, with the full commit SHA of a build you tested in dev. You approve the `production` environment, then the image is tagged `:prd`. There is no prd host yet, so this only re-tags until one is set up.
