# TruthClaw OpenClaw Templates

This folder is the repo-owned entrypoint for cloning a single-agent TruthClaw setup into OpenClaw.

## Key Concepts

* This folder stores a copy-ready workspace bundle, not live runtime state.
* The canonical skill source for this repo now lives under `OpenClaw/workspace/skills/`.
* Live agent state still belongs in `~/.openclaw`.

## Usage

* Copy `workspace/*` into `~/.openclaw/workspace-<agentId>/`.
* Run the bundled `skills/` tree from that workspace.

## What Lives Here

* `workspace/HEARTBEAT.md`: heartbeat instructions for one TruthClaw agent
* `workspace/AGENTS.md`: workspace rules and invariants
* `workspace/TOOLS.md`: required local skills and commands
* `workspace/watchlist.md`: seeded tracked projects for the MVP demo
* `workspace/skills/`: bundled local skills used by the heartbeat

## Runtime Boundary

These files are templates.

They are meant to be copied into the active OpenClaw runtime under paths like:

* `~/.openclaw/workspace-<agentId>/HEARTBEAT.md`
* `~/.openclaw/workspace-<agentId>/AGENTS.md`
* `~/.openclaw/workspace-<agentId>/TOOLS.md`
* `~/.openclaw/workspace-<agentId>/watchlist.md`
* `~/.openclaw/workspace-<agentId>/skills/...`

The real runtime state still lives in `~/.openclaw`, not in this repo.

## Skill Source Of Truth

The canonical skill packages in this repo now live at:

* `workspace/skills/earth-watch/`
* `workspace/skills/world-monitor-context/`
* `workspace/skills/nominatim-geocoder/`
* `workspace/skills/open-meteo-context/`
* `workspace/skills/overpass-osm-context/`
* `workspace/skills/content-creation/`

## Why This Split Exists

TruthClaw uses `World Monitor` as a context layer and the EO tool as the proof layer:

1. The heartbeat reads `watchlist.md`.
2. It calls the World Monitor context CLI to gather recent signals.
3. It uses helper skills when it needs geocoding, weather context, or OSM structure.
4. It decides whether a given story is worth an EO refresh.
5. It calls the stateless EO tool with direct analysis inputs.
6. It hands the results to X/video publishing skills.

This keeps the repo portable while matching the current OpenClaw runtime conventions.
