# 0002: Tech stack

Status: accepted for the proof of concept

## Context

The tool is a browser app with a 3D viewer, data files validated at the boundary, and a CAD conversion step. The owner is proficient in JavaScript and prefers JS libraries and frameworks.

## Decision

TypeScript throughout, in a pnpm workspace with Turborepo.

- Web: React 19, Vite, Tailwind v4, TanStack Router (file-based) and Query, Zustand.
- 3D: three.js with React Three Fiber v9.
- Shared logic and schemas: `packages/core` with Zod, used by the browser and CI.
- Tests: Vitest for units and components, Playwright for user flows.
- Lint: oxlint, the linter in the official Vite template.
- CAD conversion: OpenCASCADE (Python) in GitHub Actions, then glTF-Transform. Not scaffolded yet.
- Backend (Fastify, PostgreSQL, Drizzle) only when accounts or uploads arrive.

## Consequences

- No backend is needed for v0.1; builds live in files, URLs and the browser.
- The resolver is written once and runs in the browser and in CI.
- `packages/core` is consumed as TypeScript source (a "just-in-time" internal package), so it needs no build step.
- shadcn/ui is planned for components but is not installed yet; its `init` could not run in the setup environment. Run `pnpm dlx shadcn@latest init -c apps/web` locally when the first component is needed.
