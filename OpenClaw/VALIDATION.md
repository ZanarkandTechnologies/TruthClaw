# TruthClaw OpenClaw Validation

Use this checklist to validate the single-agent flow without guessing what should happen next.

## 1. Workspace Template Check

Confirm the copy-ready files exist:

- `OpenClaw/workspace/HEARTBEAT.md`
- `OpenClaw/workspace/AGENTS.md`
- `OpenClaw/workspace/TOOLS.md`
- `OpenClaw/workspace/watchlist.md`

Expected result:

- one OpenClaw agent can be equipped from repo-owned templates

## 2. Context CLI Check

Run:

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

Expected result:

- JSON output
- `signalSummary` and `recommendation`
- `sources` array with per-endpoint status
- `recentSignals` array
- `candidateClaims` and `supportingLinks`
- partial success is acceptable if some World Monitor feeds are auth-restricted

## 2a. Helper Skill Checks

These checks assume the helper skills were copied into the active OpenClaw workspace alongside `earth-watch` and `world-monitor-context`.

Run:

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search --query "The Line, Saudi Arabia"
python3 skills/open-meteo-context/scripts/weather_cli.py forecast --lat 28.10 --lon 37.02
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize --bbox "36.96,28.05,37.08,28.16"
```

Expected result:

- each helper returns JSON
- Nominatim returns coordinates
- Open-Meteo returns `current` or `daily` weather data
- Overpass returns an AOI structure summary

## 3. EO Tool Dry Run

Run:

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode construction_change \
  --bbox "36.96,28.05,37.08,28.16" \
  --before-start 2024-01-01 \
  --before-end 2024-03-31 \
  --after-start 2025-01-01 \
  --after-end 2025-03-31 \
  --out-dir tmp/earth-watch-validation/saudi-line \
  --dry-run
```

Expected result:

- JSON output with `selectedImages`, `metrics`, `quality`, and `artifacts`

## 4. EO Tool Live Run

Run:

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode water_change \
  --bbox "14.95,11.95,15.15,12.15" \
  --before-start 2024-05-01 \
  --before-end 2024-06-30 \
  --after-start 2024-10-15 \
  --after-end 2024-11-15 \
  --out-dir tmp/earth-watch-validation/chad-water
```

Expected result:

- `before_rgb.png`
- `after_rgb.png`
- a diff figure
- `report.png`
- JSON output with live `selectedImages` and `metrics`

## 5. Publish Handoff Check

Inspect the combined context + EO outputs and confirm the heartbeat can make one of these actions:

- `dashboard_only`
- `draft_x_post`
- `make_video`

Expected decision rule:

- context explains why the story matters now
- EO artifacts prove the visible-change part
- the agent, not the EO tool, chooses the publish action
