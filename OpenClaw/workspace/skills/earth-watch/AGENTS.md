# Earth Watch Skill Rules

## Scope

- This module packages a single-agent Earth observation workflow for TruthClaw/OpenClaw.
- Keep the skill deterministic-first: the Python tool returns structured metrics and artifact paths; the agent interprets and publishes them.

## Invariants

- Every EO run is for exactly one AOI/time-window comparison at a time.
- The EO tool is stateless: it accepts analysis inputs and writes artifacts, but does not own project memory or next-action orchestration.
- Optional tracked project files are wrappers around the minimum EO inputs, not the primary tool contract.
- The EO tool may fail when imagery quality or required inputs are insufficient; the agent must not invent results.
- Satellite evidence supports visible-change claims only; do not overstate policy conclusions.

## Testing

- The canonical lightweight verification is the dry run:
  - `python skills/earth-watch/scripts/eo_tool.py compare --mode vegetation_change --bbox="-60.4,-3.5,-59.8,-2.9" --before-start 2025-01-01 --before-end 2025-03-31 --after-start 2025-04-01 --after-end 2025-06-30 --out-dir tmp/earth-watch-test --dry-run`
- Live verification is only complete when the tool writes real before/after images and a report figure.
- When touching the script, keep the JSON contract stable and machine-readable.

## Conventions

- Put reusable prompt/runbook material under `references/`.
- Put sample tracked projects under `examples/`.
- Keep output JSON concise and explicit enough for OpenClaw skills to consume without scraping freeform text.
