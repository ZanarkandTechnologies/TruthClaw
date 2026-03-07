# Product Requirements Document: TruthClaw

**Status**: Draft  
**Created**: 2026-03-06  
**Updated**: 2026-03-06

## Product Summary

TruthClaw is a single-agent Earth observation product that turns sustainability and infrastructure claims into satellite-backed evidence.

The first hackathon slice focuses on:

- a single OpenClaw agent
- a small watchlist of tracked claims
- an API-first World Monitor context fetcher
- a Convex-backed tracked project registry and dashboard API
- a stateless EO tool that fetches and compares Sentinel-2 imagery
- publish-ready outputs for dashboard, Telegram, X, and video workflows

## Job To Be Done

When a public institution, company, or media narrative makes a visible claim about land, water, or infrastructure, operators need an agent that can quickly check the right area and time window, generate evidence artifacts, and publish a concise verdict without building a full remote-sensing pipeline from scratch.

## Audience

- Hackathon judges
- Journalists and researchers
- Climate accountability groups
- Policy and infrastructure analysts
- Demo viewers who need a clear, visual explanation

## Problem

Satellite data is abundant but difficult to operationalize in a repeatable agent workflow.
Most claim verification is either manual, too slow, or too vague to be trusted.

## Solution

TruthClaw combines:

- OpenClaw heartbeat-driven orchestration
- an API-first World Monitor context layer
- direct no-key helper skills for geocoding, weather, and OSM context
- a Convex-backed dashboard state layer
- a deterministic Earth observation tool
- lightweight watchlist memory
- publish-ready reporting outputs

The agent decides **when** to analyze and **what** to publish.
The EO tool only decides **how** to compute evidence from imagery.

## Core Architecture

```mermaid
flowchart LR
    Watchlist[WatchlistMemory]
    Context[WorldMonitorContextCLI]
    Agent[OpenClawAgent]
    Backend[ConvexHttpAndQueries]
    EO[EarthObservationTool]
    Artifacts[ImageArtifactsAndMetrics]
    Publish[PublishWorkflows]
    UI[DashboardAndUI]

    Watchlist --> Agent
    Context --> Agent
    Agent --> EO
    Agent --> Backend
    EO --> Artifacts
    Artifacts --> Agent
    Backend --> UI
    Agent --> Publish
```

## Core Behaviors

- One agent reads a watchlist of tracked claims.
- The agent fetches recent context from selected `api.worldmonitor.app` endpoints.
- The agent can optionally call direct helper skills when it needs geocoding, weather, or OSM structure context.
- The agent decides whether a tracked item needs refresh.
- The agent calls the EO tool with minimum analysis inputs:
  - `mode`
  - `bbox`
  - `before/after` windows
  - `out-dir`
- The EO tool returns:
  - selected imagery metadata
  - metrics
  - quality/confidence
  - artifact paths
- The agent persists project state, timeline updates, and artifacts through the Convex HTTP API.
- The agent drafts verdicts and downstream publish actions.

## Why The EO Tool Is Stateless

The tool does not own:

- project memory
- scheduling
- next-action decisions
- publishing policy

This keeps the architecture simple:

- memory stays in the agent
- artifacts stay in a stable folder
- the EO script stays reusable and deterministic

## Demo Stories

### 1. Brazil

**Question:** Did visible deforestation fall in the monitored Amazon AOI?

Mode:

- `vegetation_change`

Key evidence:

- RGB before/after
- NDVI delta

### 2. Chad

**Question:** Did flood-related water extent materially change around N'Djamena?

Mode:

- `water_change`

Key evidence:

- RGB before/after
- NDWI delta

### 3. Saudi Arabia

**Question:** Is there visible progress at The Line?

Mode:

- `construction_change`

Key evidence:

- RGB before/after
- heuristic visible-delta map

## OpenClaw Packaging

Repo-owned OpenClaw templates now live under:

- `OpenClaw/workspace/HEARTBEAT.md`
- `OpenClaw/workspace/AGENTS.md`
- `OpenClaw/workspace/TOOLS.md`
- `OpenClaw/workspace/watchlist.md`
- `OpenClaw/workspace/skills/truthclaw-backend-api/`

These are copy-ready templates for `~/.openclaw/workspace-<agentId>/`.
The active runtime is still outside the repo.

## Inputs

### Agent-owned watchlist memory

The watchlist should store:

- claim title
- country
- SDG tag
- optional `place_query` for geocoding
- AOI bbox
- before/after windows
- output folder
- last known status
- optional context keywords
- optional entity for narrative context lookups

### World Monitor context inputs

The context CLI accepts direct watchlist fields:

- `projectId`
- `country`
- `bbox`
- repeated `keyword`
- optional `entity`
- optional tags

### Direct helper skill inputs

Additional no-key helper skills accept:

- Nominatim: place query or lat/lon
- Open-Meteo: lat/lon and optional date window
- Overpass: bbox

### EO tool inputs

The EO tool requires only:

- `mode`
- `bbox`
- `before-start`
- `before-end`
- `after-start`
- `after-end`
- `out-dir`

Even though the EO tool is stateless, it currently wraps Planetary Computer access internally so one deterministic call can search Sentinel-2 imagery, choose usable scenes, load bands, compute metrics, and write artifact files without pushing low-level raster orchestration into the heartbeat.

## Outputs

### EO outputs

- selected image metadata
- metrics
- quality/confidence
- `before_rgb.png`
- `after_rgb.png`
- diff figure
- `report.png`

### Agent outputs

- World Monitor context JSON
- dashboard brief
- dashboard state persisted in Convex
- Telegram brief
- X draft
- video brief
- operator summary

## Scope Boundaries

In scope now:

- one single OpenClaw agent
- seeded watchlist memory
- API-first World Monitor context fetching
- no-key helper skills for geocoding, weather, and OSM structure
- Convex-backed tracked projects, updates, and artifact metadata
- agent-facing HTTP ingress for project persistence
- deterministic Sentinel-2 comparison workflow
- dashboard/Telegram/X/video handoff outputs

Out of scope now:

- multi-agent coordination
- automatic global pledge ingestion
- freeform image interpretation without EO metrics
- full World Monitor integration as a required dependency

## Role Of World Monitor

World Monitor is part of MVP as a context layer.

Use it later as:

- trigger/context feed
- event-discovery layer
- supporting narrative source

Do not use it as the proof layer.
Do not scrape the dashboard UI when the API can provide the same context.

## Success Metrics

- The EO tool generates real before/after imagery and report figures.
- The context CLI returns machine-readable JSON even when some upstream feeds are auth-restricted.
- The single-agent heartbeat can read one watchlist item and run the tool.
- The agent can persist a tracked project update that appears in the dashboard without editing seed files.
- Telegram can publish a concise project brief for persisted records.
- The agent can draft a concise evidence brief from structured EO outputs.
- At least one demo story is end-to-end believable and visually strong.

## Risks

- AOIs that are too large can make live runs slow.
- Construction mode is less precise than vegetation/water modes.
- Cloud quality can block otherwise good-looking runs.
- Some World Monitor endpoints are auth-restricted from a generic external client and may return partial coverage.
- Public helper APIs can rate limit or throttle if queried too aggressively.
- Overclaiming policy conclusions from visible-change evidence would reduce trust.

## Recommended Next Slice

1. Seed the Convex project registry with the highest-value demo lanes.
2. Teach the active agent workspace to persist updates through `skills/truthclaw-backend-api/`.
3. Add a stronger X publishing stub.
4. Add a video-generation handoff using existing artifact paths.
