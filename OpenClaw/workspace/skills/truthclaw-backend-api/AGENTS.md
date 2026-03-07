# TruthClaw Backend API Skill Rules

## Scope

- This skill persists TruthClaw project state through the Convex HTTP API.
- It is the agent-facing write path for the TruthClaw dashboard.
- It does not replace `world-monitor-context` or `earth-watch`.

## Invariants

- Create or upsert the project before appending updates or artifacts.
- Persist EO results before attempting Telegram publishing.
- HTTP responses must stay machine-readable and concise for heartbeat consumption.
- Dashboard state is the source of truth for externally published updates.

## Testing

- A successful project create call returns JSON with `ok: true`.
- A successful artifact registration returns the project id and artifact id.
- Telegram publishing should fail cleanly with `telegram_not_configured` when env vars are missing.
