# TruthClaw UI

## Purpose

Render the TruthClaw evidence globe from Convex-backed tracked projects while preserving seeded demo records as fallback when the backend is still empty.

## Public Entrypoints

- `src/App.tsx` - globe shell, Convex query wiring, modal state
- `src/components/EvidenceGlobe.tsx` - 3D globe interaction surface
- `src/components/EventEvidenceModal.tsx` - project detail modal
- `convex/projects.ts` - project, update, and artifact queries/mutations
- `convex/http.ts` - agent-facing HTTP API

## Minimal Example

```bash
cd ui
npm install
npm run dev
```

The frontend reads `VITE_CONVEX_URL` from `.env.local` and connects through `ConvexProvider`.

## How To Test

```bash
npm run test:once
npm run lint
npm run build
```
