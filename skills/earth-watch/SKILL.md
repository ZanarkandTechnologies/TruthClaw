---
name: earth-watch
description: Track a small watchlist of country claims, run deterministic Sentinel-2 analysis, and produce publishable evidence briefs for TruthClaw/OpenClaw.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["python3"],"files":["skills/earth-watch/scripts/eo_tool.py"]}}}
---

# Earth Watch

## Goal

Wake on heartbeat, inspect tracked projects, decide whether an evidence refresh is needed, run the local EO tool for one project, then produce publish-ready outputs.

This skill is designed for a **single OpenClaw agent** running inside the same TruthClaw/OpenClaw environment.

## Inputs

- Minimum EO tool inputs:
  - `analysisMode`
  - `bbox`
  - `beforeWindow`
  - `afterWindow`
  - `outDir`
- Optional tracked project metadata stored outside the tool:
  - `projectId`
  - `country`
  - `sdg`
  - `title`
  - `claimText`
  - `publishChannels`
- Optional trigger/context summary from `World Monitor`, RSS, or operator notes
- Optional label for folder naming only

## Outputs

- Structured EO result JSON
- Artifact file paths
- Metrics and quality/confidence metadata
- No orchestration decision; the agent decides what to do next

## Workflow

1. Read the tracked project and current timeline context.
2. Decide whether a fresh EO run is justified:
   - new public claim
   - scheduled refresh due
   - operator-requested refresh
   - previous run blocked but now has sufficient inputs
3. Call the EO tool with direct inputs:

```bash
python skills/earth-watch/scripts/eo_tool.py compare \
  --mode "$ANALYSIS_MODE" \
  --bbox="$BBOX" \
  --before-start "$BEFORE_START" \
  --before-end "$BEFORE_END" \
  --after-start "$AFTER_START" \
  --after-end "$AFTER_END" \
  --out-dir "$OUT_DIR"
```

4. Parse the returned JSON and extract:
   - selected imagery dates
   - metrics
   - quality/confidence
   - artifact paths
5. Produce:
   - one-sentence verdict
   - dashboard brief
   - X draft if timely
   - video brief if visually strong

## Command Patterns

### EO tool execution

```bash
python skills/earth-watch/scripts/eo_tool.py compare \
  --mode vegetation_change \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --before-start 2025-01-01 \
  --before-end 2025-03-31 \
  --after-start 2025-04-01 \
  --after-end 2025-06-30 \
  --out-dir tmp/earth-watch-demo
```

## Decision Rules

- Prefer exactly one high-value project per heartbeat.
- Never invent coordinates or date windows.
- The tool does not decide `dashboard_only`, `draft_x_post`, or `make_video`.
- Those decisions belong to the OpenClaw agent after inspecting tool outputs.

## What The EO Tool Needs

The EO tool is **not** a general AI image interpreter. It needs:

- a stable AOI (`bbox` or equivalent)
- before/after date windows
- an analysis mode:
  - `vegetation_change`
  - `water_change`
  - `construction_change`

For MVP, seed AOIs once in agent memory or a watchlist file. Do not ask the agent to rediscover coordinates every run.

## Guardrails

- Satellite imagery supports visible-change conclusions only.
- If imagery quality is poor, return `blocked` rather than pretending confidence.
- Do not claim policy success/failure solely from EO metrics.
- Keep outputs structured enough for downstream publish skills to consume.

## References

- Example heartbeat: `references/heartbeat-single-agent.md`
- Example dry run: `references/full-flow-dry-run.md`
- Example watchlist memory: `references/watchlist-memory-example.md`
- Example tracked project: `examples/brazil-amazon-project.json`
