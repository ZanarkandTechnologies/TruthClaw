# Earth Watch

Purpose:
- Run a single-agent Earth observation workflow for tracked country projects.

Public API / entrypoints:
- Skill: `skills/earth-watch/SKILL.md`
- EO tool: `skills/earth-watch/scripts/eo_tool.py`
- Context companion: `skills/world-monitor-context/scripts/context_cli.py`
- Example heartbeat: `skills/earth-watch/references/heartbeat-single-agent.md`
- Example project wrapper: `skills/earth-watch/examples/brazil-amazon-project.json`

Minimal example:

```bash
python skills/earth-watch/scripts/eo_tool.py compare \
  --mode vegetation_change \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --before-start 2025-01-01 \
  --before-end 2025-03-31 \
  --after-start 2025-04-01 \
  --after-end 2025-06-30 \
  --out-dir tmp/earth-watch-demo \
  --dry-run
```

How to test:
- Run the dry-run command above and confirm JSON output includes:
  - `ok`
  - `mode`
  - `bbox`
  - `selectedImages`
  - `metrics`
  - `quality`
  - `artifacts`
- Run a live command and confirm the tool writes actual files under `out-dir`:
  - `before_rgb.png`
  - `after_rgb.png`
  - diff figure
  - `report.png`
