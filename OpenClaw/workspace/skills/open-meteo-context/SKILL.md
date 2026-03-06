---
name: open-meteo-context
description: Fetch no-key current and historical weather context from Open-Meteo for a TruthClaw AOI. Use for flood, drought, heat, and storm narrative context.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["python3"],"files":["skills/open-meteo-context/scripts/weather_cli.py"]}}}
---

# Open-Meteo Context

## Goal

Give the agent a fast no-key weather context tool for an AOI without routing through World Monitor.

## Inputs

- `lat`
- `lon`
- `start-date`
- `end-date`

## Outputs

- daily historical weather summaries
- current forecast context
- simple totals and averages for agent consumption

## Command Patterns

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py history \
  --lat 12.05 \
  --lon 15.05 \
  --start-date 2024-10-15 \
  --end-date 2024-11-15
```

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py forecast \
  --lat 28.10 \
  --lon 37.02
```
