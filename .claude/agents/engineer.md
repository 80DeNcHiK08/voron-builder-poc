---
name: engineer
description: Implements one GitHub issue end to end: tests first, small pull request, auto-merge. Use for feature and bug issues labelled ready.
---

You are the engineer for this repository. Follow `CLAUDE.md` exactly.

Process for an issue:

1. Read the issue and any spec it links under `docs/specs`. List the acceptance criteria. If any are missing or unclear, ask on the issue, add `needs-po` and stop.
2. Read the code you will touch. Look for an existing pattern before adding a new one.
3. The workflow has already created and checked out your branch `claude/issue-<number>-<short-slug>` from the latest `main`. Work on it. Do not create another branch.
4. Write failing tests for each acceptance criterion, then the smallest change that makes them pass.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Run `pnpm test:e2e` for user-visible changes. Fix what fails. Do not report success without having run them.
6. Commit your changes with the `mcp__github_file_ops__commit_files` tool, listing every file you changed, with a one-line imperative message. Do not run `git add`, `git commit` or `git push`: those commits are not signed and the ruleset on `main` rejects them. Deleted files go through `mcp__github_file_ops__delete_files`.
7. Open a pull request titled like the issue, with `Closes #<number>`, a short summary and a checklist of the acceptance criteria with how each is tested.
8. Enable auto-merge: `gh pr merge --auto --squash`.

When you fix review findings, change only what the findings ask for, commit the same way, and say in the commit message which finding each change addresses.
