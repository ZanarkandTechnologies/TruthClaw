# TruthClaw Convex Backend Rules

## Scope

- `schema.ts` defines the persisted TruthClaw dashboard records.
- `projects.ts` exposes the read/write project contract for the UI and HTTP ingress.
- `http.ts` is the OpenClaw agent ingress layer.
- `telegram.ts` owns Telegram publishing side effects.

## Invariants

- `projects` is the stable project registry for the dashboard.
- `projectUpdates` and `artifacts` are append-only side tables.
- HTTP routes forward into typed Convex functions instead of duplicating domain logic.
- Telegram publishing must fail cleanly when credentials are absent.

## Testing

- `npm run test:once`
- `npm run lint`
- `npm run build`
