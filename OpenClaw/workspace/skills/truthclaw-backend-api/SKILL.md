---
name: truthclaw-backend-api
description: Create and update tracked TruthClaw projects through the Convex HTTP API, register EO artifacts, and trigger Telegram publishing after persistence succeeds.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["curl"],"env":["TRUTHCLAW_API_KEY"],"network":["truthclaw-convex-site"]}}}
---

# TruthClaw Backend API

## Goal

Persist TruthClaw projects, timeline updates, and evidence artifacts into the Convex-backed dashboard so the website reflects what the agent is doing.

## Base URL

Hardcoded TruthClaw backend site:

- `https://vivid-pelican-105.eu-west-1.convex.site`

Runtime secret still required:

- `TRUTHCLAW_API_KEY`

Example:

```bash
export TRUTHCLAW_API_BASE="https://vivid-pelican-105.eu-west-1.convex.site"
export TRUTHCLAW_API_HEADER="x-truthclaw-key: ${TRUTHCLAW_API_KEY}"
```

## Recommended Workflow

1. Create or upsert the tracked project before the first EO run.
2. Append timeline updates as the heartbeat progresses.
3. Register EO artifacts after `earth-watch` returns artifact paths.
4. Trigger Telegram publishing only after the project update is persisted.

## HTTP Endpoints

### List projects

```bash
curl -s "${TRUTHCLAW_API_BASE}/api/projects/list"
```

### Get one project

```bash
curl -s "${TRUTHCLAW_API_BASE}/api/projects/get?projectId=saudi-line-progress"
```

### Create or upsert a project

```bash
curl -s -X POST "${TRUTHCLAW_API_BASE}/api/projects/create" \
  -H "${TRUTHCLAW_API_HEADER}" \
  -H "content-type: application/json" \
  -d '{
    "project": {
      "projectId": "saudi-line-progress",
      "country": "Saudi Arabia",
      "sdg": "SDG9",
      "title": "Is The Line actually progressing?",
      "claimText": "Public milestone updates suggest visible construction progress continues around The Line corridor.",
      "claimSourceUrl": "https://www.neom.com/en-us",
      "analysisMode": "construction_change",
      "visibilityType": "construction",
      "coordinates": { "lat": 28.1, "lng": 35.2 },
      "aoi": {
        "type": "bbox",
        "bbox": [34.9, 27.8, 35.5, 28.4],
        "label": "Infrastructure watch corridor near The Line"
      },
      "beforeWindow": { "start": "2024-10-01", "end": "2024-12-31" },
      "afterWindow": { "start": "2025-05-01", "end": "2025-06-30" },
      "publishChannels": ["dashboard", "telegram", "x", "video"],
      "status": "needs_review",
      "confidence": "medium",
      "observations": [],
      "notes": ["OpenClaw persisted this tracked project."]
    }
  }'
```

### Append a project update

```bash
curl -s -X POST "${TRUTHCLAW_API_BASE}/api/projects/append-update" \
  -H "${TRUTHCLAW_API_HEADER}" \
  -H "content-type: application/json" \
  -d '{
    "projectId": "saudi-line-progress",
    "update": {
      "title": "EO comparison completed",
      "detail": "Earth Watch finished a construction_change comparison and wrote fresh artifacts.",
      "source": "openclaw"
    }
  }'
```

### Register an artifact

```bash
curl -s -X POST "${TRUTHCLAW_API_BASE}/api/artifacts/register" \
  -H "${TRUTHCLAW_API_HEADER}" \
  -H "content-type: application/json" \
  -d '{
    "projectId": "saudi-line-progress",
    "artifact": {
      "artifactId": "saudi-report-2026-03-06",
      "label": "TruthClaw report figure",
      "kind": "report",
      "summary": "Fresh report figure generated from the latest EO run.",
      "localPath": "tmp/earth-watch/saudi-line-progress/report.png"
    }
  }'
```

### Publish to Telegram

```bash
curl -s -X POST "${TRUTHCLAW_API_BASE}/api/projects/publish-telegram" \
  -H "${TRUTHCLAW_API_HEADER}" \
  -H "content-type: application/json" \
  -d '{
    "projectId": "saudi-line-progress"
  }'
```

## Guardrails

- Do not register an artifact before the owning project exists.
- Keep EO artifact paths and summaries explicit; do not rely on freeform memory.
- Include `x-truthclaw-key` on every write route.
- Treat Telegram publishing as optional when backend env vars are missing.
- Persist the dashboard state before attempting external distribution.
