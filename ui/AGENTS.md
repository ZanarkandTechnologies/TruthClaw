# TruthClaw UI Rules

## Scope

- `src/` contains the globe UI and modal presentation.
- `convex/` contains the persisted dashboard contract and agent ingress routes.
- The UI reads from Convex and may fall back to seed data for demo continuity.

## Invariants

- The globe remains the primary navigation surface.
- Seeded records are demo fallback only; persisted Convex records override them by `projectId`.
- The hackathon dossier may enrich seeded records with frontend-only verdict, timeline, session, and EO image fields without forcing a Convex schema change. `MEM-0146`
- Telegram publishing is agent-only through the authenticated Convex HTTP ingress.
- The EO tool and context skills remain outside the UI module.

## Testing

- `npm run test:once`
- `npm run lint`
- `npm run build`
