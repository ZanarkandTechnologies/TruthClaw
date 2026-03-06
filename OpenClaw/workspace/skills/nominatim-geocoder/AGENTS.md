# Nominatim Geocoder Skill Rules

## Scope

- This skill converts place names to coordinates and can reverse geocode coordinates to a human-readable place.
- It is a helper skill for watchlist authoring and context enrichment.

## Invariants

- The CLI must stay no-key and use the public Nominatim API politely.
- Results are hints, not proof.
- The output must stay machine-readable for agent consumption.

## Testing

- Unit tests should cover argument parsing helpers and URL construction.
- Live checks should confirm a query returns coordinates for at least one known place.
