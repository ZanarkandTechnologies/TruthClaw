# TruthClaw

**Public promises go in. Satellite-backed proof comes out.**

TruthClaw is an autonomous Earth Intelligence agent that fact-checks sustainability and infrastructure claims using real Sentinel-2 imagery. One OpenClaw agent watches a watchlist, fetches context from World Monitor and no-key APIs, runs deterministic EO analysis, persists results into a Convex-backed dashboard, and publishes evidence—without hand-holding.

## One-Liner for Judges

> An agent that watches real-world data streams, navigates to satellite imagery automatically, analyzes with deterministic tools, and delivers actionable intelligence—exactly what the Earth Intelligence Agent challenge asks for.

## Demo Highlights

- **Chad recovery** — Flood waters receding around N'Djamena → Supported (water coverage fell sharply) → [Watch](https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nnk6pszb0zh1hzn6cn130.mp4)
- **Saudi Arabia** — Visible progress at The Line / NEOM → Weak (~0.28% surface change in monitored AOI) → [Watch](https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nng2dee7x3j1n7sge461n.mp4)

See `docs/demo-run-output.md` for commands, JSON outputs, and mock X posts.

## Track Alignment

- **Watch real-world data streams** → World Monitor API + Nominatim, Open-Meteo, Overpass
- **Navigate to satellite imagery automatically** → EO tool + Planetary Computer Sentinel-2
- **Analyze with tools it builds or adapts** → Deterministic NDVI/NDWI/construction modes
- **Deliver actionable intelligence** → dashboard updates, Telegram delivery, X drafts, video briefs
- **Autonomous (no hand-holding)** → Heartbeat-driven loop, agent owns decisions
- **Learn / discover what works** → Watchlist memory, context-triggered refresh

## How It Works

A single OpenClaw agent:

- tracks a small watchlist of country or infrastructure claims
- fetches trigger context from `World Monitor` APIs
- fetches helper context from no-key geocoding, weather, and OSM APIs
- fetches real Sentinel-2 imagery via Microsoft Planetary Computer
- compares before/after conditions with deterministic EO analysis
- persists tracked projects, updates, and artifacts into Convex
- generates evidence briefs, Telegram updates, X drafts, and video briefs

## Why This Exists

Public sustainability and infrastructure claims are often hard to verify quickly. TruthClaw turns Earth observation data into an agentic workflow that can repeatedly check visible change and publish readable evidence.

## What The Agent Tracks

MVP watchlist examples:

- Brazil: did visible deforestation fall in the monitored Amazon AOI?
- Chad: did flood-related water extent materially change around N'Djamena?
- Saudi Arabia: is there visible progress at The Line?

The system is intentionally narrow: one agent, one watchlist, one EO tool, one publish flow.

## Agent Loop (Heartbeat)

1. Heartbeat wakes → reads watchlist memory.
2. Shortlists one tracked item that is due or interesting.
3. Calls World Monitor context CLI for that item.
4. Calls EO tool with `mode`, `bbox`, `before/after` windows, `out-dir`.
5. EO tool returns images, metrics, quality, artifact paths.
6. Agent persists the project update and EO artifacts through the TruthClaw backend API.
7. Agent decides: dashboard only, publish to Telegram, draft X post, or generate video brief.

Architecture sketch:

![TruthClaw architecture](./architecture.png)

## Current Repository Layout

- `README.md`: product overview and pitch context
- `docs/prd.md`: product requirements and demo flow
- `OpenClaw/`: repo-owned OpenClaw bundle
- `OpenClaw/workspace/`: copy-ready workspace files for one agent
- `OpenClaw/workspace/skills/earth-watch/`: EO skill package + examples
- `OpenClaw/workspace/skills/world-monitor-context/`: API-first context skill for `World Monitor`
- `OpenClaw/workspace/skills/nominatim-geocoder/`: no-key geocoding helper
- `OpenClaw/workspace/skills/open-meteo-context/`: no-key weather helper
- `OpenClaw/workspace/skills/overpass-osm-context/`: no-key OSM structure helper
- `OpenClaw/workspace/skills/truthclaw-backend-api/`: Convex HTTP API contract for dashboard persistence
- `ui/`: frontend and Convex app

## OpenClaw Templates

The repo-owned workspace templates now live under:

- `OpenClaw/workspace/HEARTBEAT.md`
- `OpenClaw/workspace/AGENTS.md`
- `OpenClaw/workspace/TOOLS.md`
- `OpenClaw/workspace/watchlist.md`

These files are meant to be copied into `~/.openclaw/workspace-<agentId>/`.

The live runtime still belongs in `~/.openclaw`.

## Earth Watch Skill

The first working skill package lives at:

- `OpenClaw/workspace/skills/earth-watch/SKILL.md`
- `OpenClaw/workspace/skills/earth-watch/scripts/eo_tool.py`

Important design choice:

- the EO tool is **stateless**
- the agent owns memory and orchestration
- the tool only computes evidence and writes artifacts

Planetary Computer currently lives inside the EO tool because the EO proof step needs to:

- search imagery candidates
- assess quality and cloud usability
- load the right Sentinel-2 bands
- compute indices like NDVI or NDWI
- write the before/after artifact set in one deterministic run

That is still an external dependency, but it is intentionally wrapped inside the EO proof tool so the OpenClaw agent does not have to orchestrate low-level raster steps itself.

If needed later, the imagery search step can be split into a separate skill, but the current wrapper keeps the proof pipeline simpler and more reliable for the hackathon.

## World Monitor Context Skill

TruthClaw now uses an API-first context layer instead of scraping the dashboard UI.

The context CLI lives at:

- `OpenClaw/workspace/skills/world-monitor-context/SKILL.md`
- `OpenClaw/workspace/skills/world-monitor-context/scripts/context_cli.py`

Its job is to call selected `api.worldmonitor.app` endpoints, normalize recent signals, and tell the heartbeat whether a story looks timely enough for an EO refresh.

Important design choice:

- `World Monitor` provides trigger and narrative context
- the EO tool provides visible-change proof
- auth-restricted upstream feeds are reported as partial context instead of breaking the run

## Direct Helper Skills

TruthClaw now also includes three direct no-key helper skills so the agent does not need `World Monitor` to cover everything:

- `OpenClaw/workspace/skills/nominatim-geocoder/`
- `OpenClaw/workspace/skills/open-meteo-context/`
- `OpenClaw/workspace/skills/overpass-osm-context/`

These are useful when the agent needs:

- place name -> coordinates
- weather context around a flood, fire, or drought story
- roads, buildings, or land-use context around the AOI

## TruthClaw Backend API Skill

TruthClaw now includes a dedicated OpenClaw skill for persisting dashboard state through the Convex HTTP router.

The backend skill lives at:

- `OpenClaw/workspace/skills/truthclaw-backend-api/SKILL.md`

Its job is to:

- create or upsert tracked projects
- append project timeline updates
- register EO artifacts
- trigger Telegram publishing after persistence

## Quickstart

### Equip one OpenClaw agent

1. Copy `OpenClaw/workspace/*` into the target `~/.openclaw/workspace-<agentId>/`.
2. Start the agent with the provided `HEARTBEAT.md` and `watchlist.md`.

After that copy, the commands below run from inside the active OpenClaw workspace, so the skill paths are intentionally written as `skills/...`.

### Fetch context

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

### Geocode a place

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search \
  --query "The Line, Saudi Arabia"
```

### Fetch weather context

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py history \
  --lat 12.05 \
  --lon 15.05 \
  --start-date 2024-10-15 \
  --end-date 2024-11-15
```

### Fetch OSM structure context

```bash
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize \
  --bbox "36.96,28.05,37.08,28.16"
```

### EO tool dry run

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode vegetation_change \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --before-start 2025-01-01 \
  --before-end 2025-03-31 \
  --after-start 2025-04-01 \
  --after-end 2025-06-30 \
  --out-dir tmp/earth-watch-demo \
  --dry-run
```

### EO runtime dependencies

```bash
python3 -m pip install pystac-client planetary-computer rasterio matplotlib numpy requests
```

### Frontend

The current UI lives under `ui/`.

```bash
cd ui
npm install
npm run dev
```

### Persist a project into the dashboard

```bash
export TRUTHCLAW_API_BASE="${TRUTHCLAW_CONVEX_SITE_URL:-$CONVEX_SITE_URL}"
export TRUTHCLAW_API_HEADER="x-truthclaw-key: ${TRUTHCLAW_API_KEY}"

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
      "notes": ["Example project created from the README."]
    }
  }'
```

## What Has Been Proven

The EO tool has already been exercised with real Sentinel-2 runs that generated:

- `before_rgb.png`
- `after_rgb.png`
- diff figure
- `report.png`

Validated live modes:

- vegetation change
- water change
- construction-like visual delta

## Source Of Truth

- Agent/watchlist memory lives outside the EO tool
- Convex is the system of record for tracked dashboard projects, updates, and artifacts
- EO artifacts live under the caller-supplied `out-dir`
- `World Monitor` context is fetched through the local context CLI, not by scraping the UI
- direct helper skills fill the gaps where `World Monitor` does not expose the right public endpoint
- Publish decisions are made by the OpenClaw agent, not the EO script
- Telegram is the first external publish channel

## Next Steps

- add a stronger X publishing skill
- add a more automated video-generation handoff using the EO artifacts
- expand the context CLI only after a new upstream endpoint materially improves the trigger decision
