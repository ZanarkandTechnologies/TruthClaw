# TruthClaw Engineering Notes

## Purpose

TruthClaw is the hackathon repo for a single-agent Earth observation product that turns public claims into satellite-backed evidence.

## Structure

- Root docs explain the product and demo.
- `OpenClaw/workspace/` contains the copy-ready OpenClaw workspace, including `skills/`.
- `ui/` contains the frontend and Convex app.

## Current Architecture

- One OpenClaw agent owns watchlist memory and orchestration.
- `World Monitor` is an API-first context layer, not the proof layer.
- The EO tool is stateless and deterministic-first.
- UI and publishing are downstream surfaces, not the source of truth.

## Invariants

- The EO tool only accepts analysis inputs and writes artifacts.
- Project/watchlist memory lives outside the EO tool.
- Context fetching must tolerate partial upstream auth restrictions and report them cleanly.
- Visible-change conclusions must stay evidence-bounded.

## Validation

- Dry run:
  - `python3 skills/earth-watch/scripts/eo_tool.py compare --mode vegetation_change --bbox="-60.4,-3.5,-59.8,-2.9" --before-start 2025-01-01 --before-end 2025-03-31 --after-start 2025-04-01 --after-end 2025-06-30 --out-dir tmp/earth-watch-test --dry-run`
- Live validation should generate real image artifacts under the chosen `out-dir`.
