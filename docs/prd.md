# Product Requirements Document: TruthClaw

**Status**: Draft  
**Created**: 2026-03-06  
**Updated**: 2026-03-06

## Product Summary

TruthClaw is a single-agent Earth observation product that turns sustainability and infrastructure claims into satellite-backed evidence.

The first hackathon slice focuses on:

- a single OpenClaw agent
- a small watchlist of tracked claims
- a stateless EO tool that fetches and compares Sentinel-2 imagery
- publish-ready outputs for dashboard, X, and video workflows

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
- a deterministic Earth observation tool
- lightweight watchlist memory
- publish-ready reporting outputs

The agent decides **when** to analyze and **what** to publish.
The EO tool only decides **how** to compute evidence from imagery.

## Core Architecture

```mermaid
flowchart LR
    Watchlist[WatchlistMemory]
    Context[ContextFeeds]
    Agent[OpenClawAgent]
    EO[EarthObservationTool]
    Artifacts[ImageArtifactsAndMetrics]
    Publish[PublishWorkflows]
    UI[DashboardAndUI]

    Watchlist --> Agent
    Context --> Agent
    Agent --> EO
    EO --> Artifacts
    Artifacts --> Agent
    Agent --> Publish
    Agent --> UI
```

## Core Behaviors

- One agent reads a watchlist of tracked claims.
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

## Inputs

### Agent-owned watchlist memory

The watchlist should store:

- claim title
- country
- SDG tag
- AOI bbox
- before/after windows
- output folder
- last known status

### EO tool inputs

The EO tool requires only:

- `mode`
- `bbox`
- `before-start`
- `before-end`
- `after-start`
- `after-end`
- `out-dir`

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

- dashboard brief
- X draft
- video brief
- operator summary

## Scope Boundaries

In scope now:

- one single OpenClaw agent
- seeded watchlist memory
- deterministic Sentinel-2 comparison workflow
- dashboard/X/video handoff outputs

Out of scope now:

- multi-agent coordination
- automatic global pledge ingestion
- freeform image interpretation without EO metrics
- full World Monitor integration as a required dependency

## Role Of World Monitor

World Monitor is optional in MVP.

Use it later as:

- trigger/context feed
- event-discovery layer
- supporting narrative source

Do not use it as the proof layer.

## Success Metrics

- The EO tool generates real before/after imagery and report figures.
- The single-agent heartbeat can read one watchlist item and run the tool.
- The agent can draft a concise evidence brief from structured EO outputs.
- At least one demo story is end-to-end believable and visually strong.

## Risks

- AOIs that are too large can make live runs slow.
- Construction mode is less precise than vegetation/water modes.
- Cloud quality can block otherwise good-looking runs.
- Overclaiming policy conclusions from visible-change evidence would reduce trust.

## Recommended Next Slice

1. Add a watchlist memory file for the single agent.
2. Wire the heartbeat to read one item and call the EO tool.
3. Add an X publishing stub.
4. Add a video-generation handoff using existing artifact paths.
