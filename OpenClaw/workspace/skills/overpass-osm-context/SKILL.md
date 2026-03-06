---
name: overpass-osm-context
description: Query Overpass for roads, buildings, and land-use context inside an AOI. Use to explain what kinds of mapped features exist around a TruthClaw project.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["python3"],"files":["skills/overpass-osm-context/scripts/osm_context_cli.py"]}}}
---

# Overpass OSM Context

## Goal

Give the agent a simple AOI structure summary from OpenStreetMap without introducing API keys.

## Inputs

- `bbox`

## Outputs

- counts of feature types
- common road classes
- common land-use classes

## Command Pattern

```bash
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize \
  --bbox "36.96,28.05,37.08,28.16"
```
