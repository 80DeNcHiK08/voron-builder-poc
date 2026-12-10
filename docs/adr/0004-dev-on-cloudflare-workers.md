# 0004: Dev on Cloudflare Workers behind Cloudflare Access

Status: accepted (owner, 2026-12-07; revised 2026-12-10 from Pages to Workers). Supersedes the dev part of ADR 0003. Prd is unchanged.

## Context

v0.1 is a static SPA with pre-converted assets and no backend. Dev must be reachable only by the owner and the agents. ADR 0003 had dev as a container pulled by the VPS, with a login proxy still to be chosen.

Options considered:

- **GitHub Pages:** ruled out. Private publishing needs GitHub Enterprise Cloud and an organisation's private or internal repository. From this public repository on a personal account, the site would be public.
- **VPS with Cloudflare Tunnel and Access:** works, but needs a domain on Cloudflare and keeps dev on a shared server.
- **VPS with oauth2-proxy and GitHub login:** works, but access for headless agents is harder to keep tight.
- **Cloudflare Pages with Access:** no domain, no server, free plan. Chosen first (2026-12-07). Protecting the production `*.pages.dev` hostname as well as previews needs a manual workaround that leaves two Access applications.
- **Cloudflare Workers static assets with Access:** no domain, no server, free plan, same limits as Pages. Cloudflare recommends Workers over Pages for new projects and adds new features there. One Access setting on the Worker covers its `workers.dev` hostname and every preview URL.

## Decision

- Every merge to `main` builds `apps/web` and deploys it as a Worker with static assets only (no Worker script), configured in `apps/web/wrangler.jsonc`, with `wrangler deploy` from the `dev` environment in GitHub Actions. Unknown paths fall back to `index.html` (`not_found_handling: single-page-application`).
- Cloudflare Access protects the whole Worker: production and preview URLs (the Worker's Access tab, "All traffic").
- Access policy: deny by default. Allow the owner's email. Allow one service token for agents and CI (`Service Auth` action), as a reusable policy attached to the Worker's Access application.
- Responses carry `X-Robots-Tag: noindex` (`apps/web/public/_headers`).
- An access check runs after every deploy and daily on the production URL and a fixed preview alias (`access-probe`): logged out and wrong token are refused, the agent token gets 200.
- The container image build stays, because "Promote to prd" re-tags that image. The VPS dev container is stopped once the Worker works.

## Consequences

- GitHub now holds a Cloudflare API token that can deploy Workers (Workers Scripts edit, or the Workers Editor role), plus the agent service token, both as `dev` environment secrets. This changes ADR 0003's point that GitHub holds no dev credentials.
- Assets must respect the Workers free-plan limits: 25 MiB per file and 20,000 files per version (the same as Pages). The asset pipeline enforces the file size limit; the deploy job checks both.
- Each deploy also uploads one undeployed preview version under the `access-probe` alias, so the gate on preview URLs is tested.
- Workflow and `docs/ops/` changes are owner-only, so the owner sets this up (issues #11 and #12).
- Prd hosting is still open. When prd is chosen, revisit whether dev and prd should share one delivery path.
