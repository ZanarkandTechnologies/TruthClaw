# Overpass OSM Context Skill Rules

## Scope

- This skill queries Overpass for nearby OSM features inside a bbox.
- It is intended for AOI structure context, not for proof of change by itself.

## Invariants

- The output should summarize what is near the AOI in a machine-readable way.
- Keep the queries conservative to avoid overloading the public API.
- The agent should use this to explain EO results, not replace EO results.
