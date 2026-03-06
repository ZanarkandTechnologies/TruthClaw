# TruthClaw

TruthClaw is a hackathon project for **satellite-backed truth verification**.

It uses a single OpenClaw agent to:

- track a small watchlist of country or infrastructure claims
- fetch real Sentinel-2 imagery
- compare before/after conditions with deterministic EO analysis
- generate evidence briefs, X drafts, and video briefs

Simple pitch:

**Public promises go in. Satellite-backed proof comes out.**

## Why This Exists

Public sustainability and infrastructure claims are often hard to verify quickly.
TruthClaw turns Earth observation data into an agentic workflow that can repeatedly check visible change and publish readable evidence.

## What The Agent Tracks

MVP watchlist examples:

- Brazil: did visible deforestation fall in the monitored Amazon AOI?
- Chad: did flood-related water extent materially change around N'Djamena?
- Saudi Arabia: is there visible progress at The Line?

The system is intentionally narrow:

- one OpenClaw agent
- one watchlist
- one EO tool
- one publish flow

## How It Works

1. The heartbeat wakes.
2. The agent reads watchlist memory.
3. It chooses one tracked item worth checking now.
4. It calls the EO tool with:
   - `mode`
   - `bbox`
   - `before/after` windows
   - `out-dir`
5. The EO tool returns:
   - selected images
   - metrics
   - quality/confidence
   - artifact paths
6. The agent decides what to do next:
   - update dashboard
   - draft an X post
   - generate a video brief

Architecture sketch:

![TruthClaw architecture](./architecture.png)

## Current Repository Layout

- `README.md`: product overview and pitch context
- `docs/prd.md`: product requirements and demo flow
- `skills/earth-watch/`: OpenClaw skill package + EO tool + examples
- `ui/`: frontend and Convex app

## Earth Watch Skill

The first working skill package lives at:

- `skills/earth-watch/SKILL.md`
- `skills/earth-watch/scripts/eo_tool.py`

Important design choice:

- the EO tool is **stateless**
- the agent owns memory and orchestration
- the tool only computes evidence and writes artifacts

## Quickstart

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
- EO artifacts live under the caller-supplied `out-dir`
- Publish decisions are made by the OpenClaw agent, not the EO script

## Next Steps

- wire the single-agent heartbeat to a real watchlist memory file
- add an X publishing skill
- add a video-generation handoff using the EO artifacts
- later add `World Monitor` as a trigger/context source rather than a proof source
