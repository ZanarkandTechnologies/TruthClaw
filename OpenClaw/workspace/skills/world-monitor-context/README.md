# World Monitor Context

Use this skill to fetch API-first context from `World Monitor` for one tracked TruthClaw project.

## Purpose

The EO tool proves visible change.

This skill answers a different question:

- what recent context or trigger signals make this project worth checking now?

## Input Contract

Pass direct watchlist fields into the CLI:

- `project-id`
- `country`
- `bbox`
- repeated `keyword`
- optional `entity` for the entity-specific enrichment source
- optional `tag`

## Example

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

## Output

The CLI returns machine-readable JSON with:

- project summary
- signal strength summary
- per-source fetch status
- matched recent signals
- candidate claims
- supporting links
- notes about auth-restricted or empty feeds

## MVP Sources

The initial CLI focuses on endpoints that are useful for satellite-verifiable work and are currently reachable without scraping the UI:

- earthquakes
- wildfire detections
- conflict events
- internet outages
- enrichment signals

It also reports auth-restricted sources such as climate anomalies or unrest when they are unavailable, so the agent can explain partial context.

If `entity` is omitted, the enrichment source is skipped and the CLI relies on the openly accessible geo and infrastructure feeds only.
