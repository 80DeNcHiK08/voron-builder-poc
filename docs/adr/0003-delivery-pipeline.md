# 0003: Delivery pipeline and guardrails

Status: accepted

## Context

AI agents implement features. The owner talks only to the product owner, tests in a guarded dev environment, and promotes to prd by hand. The repository is public.

## Decision

Flow: owner and product owner write a spec → issue labelled `ready` by the owner → engineer agent opens a pull request → required checks and the reviewer agent → auto-merge → image built and published as `:dev` → dev server pulls it → owner tests → owner runs "Promote to prd".

Guardrails, enforced by GitHub settings rather than by instructions alone:

- `main` is protected by a ruleset requiring the checks `checks`, `e2e`, `review` and `path-guard`, and pull requests.
- `path-guard` runs from the `main` copy of the workflow (`pull_request_target`) and fails pull requests that touch `.github/`, `.claude/`, `CLAUDE.md`, `Dockerfile`, `docker/` or `docs/ops/` unless the author is the repository owner.
- The reviewer writes a verdict file; no file or a verdict other than `pass` fails the `review` check.
- Only the owner's `ready` label starts the engineer. The engineer gets three fix attempts per pull request, then the issue is labelled `needs-po`.
- Prd is a manual workflow in the `production` environment, which requires the owner's approval and runs only from `main`. It re-tags the exact image that ran in dev, so prd never differs from what was tested. Rolling back means promoting an older commit.
- Dev is pulled by the dev server, so GitHub holds no credentials for it.

## Consequences

- Environments with required reviewers work for free because the repository is public. Making it private would need a paid plan for that feature.
- The prd host is not chosen yet. Promotion only re-tags the image until a host is set up.
- Workflows rely on the Claude GitHub App and the secret `CLAUDE_CODE_OAUTH_TOKEN`; usage counts against the subscription's limits.
