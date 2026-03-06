# Open-Meteo Context

Use this skill to fetch current forecast or recent historical weather context for a tracked AOI.

## Purpose

This skill helps explain whether floods, fires, drought, or other visible EO changes align with recent weather conditions.

## Public API / entrypoints

- Skill: `skills/open-meteo-context/SKILL.md`
- CLI: `skills/open-meteo-context/scripts/weather_cli.py`

## Minimal example

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py history \
  --lat 12.05 \
  --lon 15.05 \
  --start-date 2024-10-15 \
  --end-date 2024-11-15
```

## How to test

- Run the command above and confirm the JSON output includes `summary` and `daily`.
- Run `forecast` mode and confirm the JSON output includes `current` or `daily`.
