# World Monitor Context Skill Rules

## Scope

- This skill fetches context and trigger signals from `api.worldmonitor.app`.
- It helps the agent decide whether a tracked project is worth an EO refresh.
- It is not a proof layer and must not replace the EO tool.

## Invariants

- The CLI must accept direct inputs from watchlist memory.
- Restricted or unavailable World Monitor endpoints must be reported as partial context, not treated as hard proof.
- The output must stay machine-readable and stable for heartbeat consumption.
- Coordinates and date windows remain agent-owned inputs; this skill only enriches them with context.

## Testing

- A successful run returns JSON with per-source status, recent signals, and supporting links.
- The CLI should still succeed with partial results when some upstream endpoints are unauthorized.

## Conventions

- Keep the endpoint list explicit in source control.
- Prefer openly accessible read endpoints first.
- Add new sources only when they materially improve the EO trigger decision.
