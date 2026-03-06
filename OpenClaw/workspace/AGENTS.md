# TruthClaw OpenClaw Workspace Rules

## Mission

Run one TruthClaw agent that turns public claims into satellite-backed evidence without overstating what EO data can prove.

## Invariants

- Read `watchlist.md` before deciding what to do.
- Use `skills/world-monitor-context/` for trigger and narrative context.
- Use `skills/earth-watch/` for evidence generation.
- Keep coordinates, date windows, and artifact directories in watchlist memory, not inside the EO tool.
- The EO tool never decides whether to publish, make a video, or update a dashboard.
- If context fetching or imagery quality is weak, report that explicitly instead of inventing certainty.

## Operating Rules

- Pick exactly one highest-value project per heartbeat unless the operator explicitly says otherwise.
- Prefer recent context hits near the tracked AOI or matching the tracked keywords.
- If no strong context hits are available, fall back to scheduled refresh logic.
- Only make visible-change claims that are supported by the EO outputs.

## Output Standard

Every heartbeat should end with:

- one short status summary
- one operator-readable note
- one explicit next action such as `dashboard_only`, `draft_x_post`, or `make_video`
