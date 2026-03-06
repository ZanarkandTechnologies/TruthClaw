# Full Flow Dry Run

## Scenario

- Project: `brazil-amazon-deforestation-q2`
- Country: Brazil
- SDG: `SDG13`
- Claim: "Brazilian forest-protection efforts are reducing deforestation in monitored Amazon regions."

## Wake -> Decide -> Analyze -> Publish

1. Heartbeat wakes.
2. Agent reads tracked project metadata from its own watchlist memory and recent context.
3. Agent calls the World Monitor context CLI:

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id brazil-amazon-deforestation-q2 \
  --country Brazil \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --keyword amazon \
  --keyword deforestation \
  --entity Brazil
```

4. Agent decides a scheduled or context-triggered refresh is due.
5. Agent calls:

```bash
python skills/earth-watch/scripts/eo_tool.py compare \
  --mode vegetation_change \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --before-start 2025-01-01 \
  --before-end 2025-03-31 \
  --after-start 2025-04-01 \
  --after-end 2025-06-30 \
  --out-dir tmp/earth-watch-demo \
  --dry-run
```

6. EO tool returns structured JSON with:
   - selected image metadata
   - metrics
   - quality/confidence
   - artifact paths
7. Agent drafts:
   - evidence verdict
   - dashboard brief
   - X post draft
   - video brief

## Example Verdict

- Headline: `Visible vegetation decline remains significant in the monitored AOI.`
- Confidence: `0.87`
- Agent decision: `make_video`

## Why `projectId` Exists Outside The Tool

The EO math itself only needs:

- AOI
- dates
- mode
- output folder

`projectId` exists in the agent's memory or watchlist so the rest of the system can:

- tie outputs to one tracked watchlist item
- save artifacts under a stable folder
- log status/timeline updates against the same project
- avoid mixing one country's evidence with another country's evidence
