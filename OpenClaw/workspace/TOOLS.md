# TruthClaw Workspace Tools

## Required Skills

- `skills/world-monitor-context/`
- `skills/earth-watch/`
- `skills/truthclaw-backend-api/`

## Required No-Key Context Skills For Full Validation

- `skills/nominatim-geocoder/`
- `skills/open-meteo-context/`
- `skills/overpass-osm-context/`

## Optional Publish Skills

- `skills/content-creation/video/ai-video-generation/`
- `skills/content-creation/audio/text-to-speech/`

## Core Commands

### Fetch World Monitor Context

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

### Geocode A Place

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search \
  --query "The Line, Saudi Arabia"
```

### Fetch Historical Weather Context

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py history \
  --lat 12.05 \
  --lon 15.05 \
  --start-date 2024-10-15 \
  --end-date 2024-11-15
```

### Fetch OSM AOI Structure

```bash
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize \
  --bbox "36.96,28.05,37.08,28.16"
```

### Run Earth Observation Proof

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode construction_change \
  --bbox "36.96,28.05,37.08,28.16" \
  --before-start 2024-01-01 \
  --before-end 2024-03-31 \
  --after-start 2025-01-01 \
  --after-end 2025-03-31 \
  --out-dir tmp/earth-watch/saudi-line-progress
```

### Append A Persisted Project Update

```bash
export TRUTHCLAW_API_BASE="${TRUTHCLAW_CONVEX_SITE_URL:-$CONVEX_SITE_URL}"
export TRUTHCLAW_API_HEADER="x-truthclaw-key: ${TRUTHCLAW_API_KEY}"

curl -s -X POST "${TRUTHCLAW_API_BASE}/api/projects/append-update" \
  -H "${TRUTHCLAW_API_HEADER}" \
  -H "content-type: application/json" \
  -d '{
    "projectId": "saudi-line-progress",
    "update": {
      "title": "Heartbeat completed",
      "detail": "The agent persisted the latest EO-backed status summary."
    }
  }'
```

## Workspace Reminder

These commands assume the required skills were copied or synced into the active OpenClaw workspace.
