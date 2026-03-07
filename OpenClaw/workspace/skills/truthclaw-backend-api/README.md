# TruthClaw Backend API Skill

Use this skill when the OpenClaw agent needs to persist tracked TruthClaw projects into the Convex-backed dashboard.

## Purpose

This skill is the bridge between:

- the agent's watchlist / EO workflow
- the TruthClaw website data model

It does not run EO analysis or fetch context. It only writes and reads persisted dashboard state through HTTP.

## Core Uses

- create or upsert tracked projects
- append project timeline updates
- register EO evidence artifacts
- trigger Telegram publishing after persistence

## Backend Base URL

Hardcoded backend site:

- `https://vivid-pelican-105.eu-west-1.convex.site`

Still required at runtime:

- `TRUTHCLAW_API_KEY`

## Minimal Flow

1. Create the tracked project.
2. Run context and EO skills.
3. Append a project update.
4. Register artifacts.
5. Optionally publish to Telegram.

All write routes require the `x-truthclaw-key` header populated from `TRUTHCLAW_API_KEY`.
