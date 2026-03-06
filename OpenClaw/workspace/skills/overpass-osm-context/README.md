# Overpass OSM Context

Use this skill to summarize roads, buildings, and land-use features around a tracked AOI.

## Purpose

This skill helps the agent explain what kind of built environment or land cover sits inside the AOI before or after an EO run.

## Public API / entrypoints

- Skill: `skills/overpass-osm-context/SKILL.md`
- CLI: `skills/overpass-osm-context/scripts/osm_context_cli.py`

## Minimal example

```bash
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize \
  --bbox "36.96,28.05,37.08,28.16"
```

## How to test

- Run the command above and confirm the JSON output includes `elementCount` and `summary`.
- Try an invalid bbox and confirm the CLI still returns JSON with `ok: false`.
