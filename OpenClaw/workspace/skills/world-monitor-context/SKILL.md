---
name: world-monitor-context
description: Fetch API-first context from World Monitor for one tracked TruthClaw project, normalize recent signals, and return machine-readable trigger hints for the OpenClaw heartbeat.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["python3"],"files":["skills/world-monitor-context/scripts/context_cli.py"]}}}
---

# World Monitor Context

## Goal

Fetch recent context from `api.worldmonitor.app` for one tracked project so the OpenClaw agent can decide whether an EO refresh is justified now.

## Inputs

- `projectId`
- `country`
- `bbox`
- repeated `keyword`
- optional `entity` for the enrichment endpoint
- optional `tag`

## Outputs

- per-source fetch status
- signal strength summary
- recent matched signals
- candidate claims
- supporting links
- notes about partial or restricted upstream coverage

## Command Pattern

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

## Decision Rules

- Use this skill before the EO tool when you need to know whether a story is timely.
- Do not use this skill as proof that a claim is true.
- If some World Monitor endpoints are unauthorized or unavailable, continue with partial context and report the limitation.
- Treat country-only matches as narrative context unless you also have a keyword or AOI-near signal.
- Keep AOIs and date windows in watchlist memory, not in the context skill.

## Recommended Workflow

1. Read one tracked project from watchlist memory.
2. Call the context CLI with the project's direct inputs.
3. Inspect `recentSignals`, `candidateClaims`, and `supportingLinks`.
4. Decide whether to run the EO tool immediately or wait for the scheduled refresh.
5. If EO results are strong, hand the final story to X/video publishing skills.
