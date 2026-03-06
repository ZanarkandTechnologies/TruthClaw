# Nominatim Geocoder

Use this skill to turn place names into coordinates or to reverse geocode a point into a readable label.

## Purpose

This skill helps the agent seed or refine watchlist AOIs without depending on World Monitor.

## Public API / entrypoints

- Skill: `skills/nominatim-geocoder/SKILL.md`
- CLI: `skills/nominatim-geocoder/scripts/geocode_cli.py`

## Minimal example

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search \
  --query "The Line, Saudi Arabia"
```

## How to test

- Run the command above and confirm the JSON output includes at least one result with `latitude` and `longitude`.
- Run reverse geocoding with a known point and confirm the output includes a `displayName`.
