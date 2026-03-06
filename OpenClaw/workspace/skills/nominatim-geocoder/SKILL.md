---
name: nominatim-geocoder
description: Convert place names to coordinates and reverse geocode coordinates using the public Nominatim API. Use for watchlist authoring, AOI bootstrapping, and place validation.
allowed-tools: Read, Write
metadata: {"openclaw":{"primaryMode":"single-agent","requires":{"runtime":["python3"],"files":["skills/nominatim-geocoder/scripts/geocode_cli.py"]}}}
---

# Nominatim Geocoder

## Goal

Give the agent a simple, no-key geocoding tool that can resolve places into coordinates before EO work begins.

## Inputs

- `query` for forward geocoding
- `lat` and `lon` for reverse geocoding
- optional `limit`

## Outputs

- machine-readable geocoding results
- display names
- latitude/longitude
- optional bounding boxes from Nominatim

## Command Patterns

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search \
  --query "N'Djamena, Chad"
```

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py reverse \
  --lat 28.10 \
  --lon 37.02
```

## Guardrails

- Geocoding results are suggestions for AOIs, not proof.
- The agent should confirm a result before using it in a long-lived watchlist.
