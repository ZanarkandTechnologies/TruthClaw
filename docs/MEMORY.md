# TruthClaw Memory

2026-03-06 00:00 Z | decision | MEM-0142 | openclaw, world-monitor, context, eo | TruthClaw uses World Monitor as an API-first trigger/context layer through a local CLI, while the EO tool remains the stateless proof layer. Repo-owned OpenClaw templates live under `OpenClaw/`, and active runtime state stays in `~/.openclaw`.
2026-03-06 00:00 Z | decision | MEM-0143 | helper-skills, geocoding, weather, osm, eo | TruthClaw adds direct no-key helper skills for Nominatim, Open-Meteo, and Overpass to fill the public-endpoint gaps left by World Monitor. Planetary Computer remains wrapped inside the EO proof tool so one deterministic EO command can search, select, analyze, and write artifacts from Sentinel-2 imagery.
