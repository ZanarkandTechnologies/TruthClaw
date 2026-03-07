# TruthClaw Convex Backend

## Purpose

Persist tracked TruthClaw projects, timeline updates, and evidence artifacts so both the globe UI and the OpenClaw agent read/write the same source of truth.

## Public API / Entrypoints

- `projects.ts`
- `http.ts`
- `telegram.ts`
- `schema.ts`

## Minimal Example

```ts
const projects = useQuery(api.projects.listProjects, {});
```

```bash
curl -s "${TRUTHCLAW_CONVEX_SITE_URL}/api/projects/list"
```

## How To Test

```bash
npm run test:once
npm run lint
npm run build
```
