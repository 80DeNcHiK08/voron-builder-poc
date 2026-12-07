# 0004: Dev on Cloudflare Pages behind Cloudflare Access

Status: accepted (owner, 2026-12-07). Supersedes the dev part of ADR 0003. Prd is unchanged.

## Context

v0.1 is a static SPA with pre-converted assets and no backend. Dev must be reachable only by the owner and the agents. ADR 0003 had dev as a container pulled by the VPS, with a login proxy still to be chosen.

Options considered:

- **GitHub Pages:** ruled out. Private publishing needs GitHub Enterprise Cloud and an organisation's private or internal repository. From this public repository on a personal account, the site would be public.
- **VPS with Cloudflare Tunnel and Access:** works, but needs a domain on Cloudflare and keeps dev on a shared server.
- **VPS with oauth2-proxy and GitHub login:** works, but access for headless agents is harder to keep tight.
- **Cloudflare Pages with Access:** no domain, no server, free plan.

## Decision

- Every merge to `main` builds `apps/web` and deploys it to a Cloudflare Pages project with `wrangler pages deploy`, from the `dev` environment in GitHub Actions.
- Cloudflare Access protects both the preview deployments and the project's `*.pages.dev` domain. The second needs the manual steps in Cloudflare's Pages "known issues" page.
- Access policy: deny by default. Allow the owner's email (one-time PIN). Allow one service token for agents and CI (`Service Auth` action).
- Pages responses carry `X-Robots-Tag: noindex`.
- An access check runs after every deploy and daily: logged out and wrong token are refused, the agent token gets 200.
- The container image build stays, because "Promote to prd" re-tags that image. The VPS dev container is stopped once Pages works.

## Consequences

- GitHub now holds a Cloudflare API token scoped to Pages edit only, plus the agent service token, both as `dev` environment secrets. This changes ADR 0003's point that GitHub holds no dev credentials.
- Assets must respect Pages limits: 25 MiB per file and 20,000 files per site on the free plan. The asset pipeline enforces the file limit.
- Workflow and `docs/ops/` changes are owner-only, so the owner sets this up (issues #11 and #12).
- Prd hosting is still open. When prd is chosen, revisit whether dev and prd should share one delivery path.
