# Watchlist Memory Example

The EO tool should stay stateless.

Store tracked projects in the agent's own memory file or another watchlist file, for example:

```md
## Earth Watchlist

### brazil-amazon-deforestation-q2
- country: Brazil
- sdg: SDG13
- title: Did Amazon deforestation actually fall?
- claim: Brazilian forest-protection efforts are reducing deforestation in monitored Amazon regions.
- mode: vegetation_change
- bbox: -60.4,-3.5,-59.8,-2.9
- before: 2025-01-01..2025-03-31
- after: 2025-04-01..2025-06-30
- artifact_dir: tmp/earth-watch/brazil-amazon-deforestation-q2
- last_status: pending_refresh

### chad-flood-water-2024
- country: Chad
- sdg: SDG6
- title: Did flood water extent increase around N'Djamena?
- mode: water_change
- bbox: 14.8,11.8,15.4,12.3
- before: 2024-05-01..2024-06-30
- after: 2024-10-15..2024-11-15
- artifact_dir: tmp/earth-watch/chad-flood-water-2024
- last_status: pending_refresh
```

The heartbeat reads this memory, chooses one item, and forwards only the EO fields into the tool.
