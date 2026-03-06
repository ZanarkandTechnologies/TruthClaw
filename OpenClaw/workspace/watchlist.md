# TruthClaw Watchlist

## brazil-amazon-deforestation-q2

- country: Brazil
- sdg: SDG13
- title: Did Amazon deforestation actually fall in the monitored AOI?
- claim: Brazilian forest-protection efforts are reducing deforestation in monitored Amazon regions.
- place_query: Amazonas, Brazil
- mode: vegetation_change
- bbox: -60.4,-3.5,-59.8,-2.9
- before: 2025-01-01..2025-03-31
- after: 2025-04-01..2025-06-30
- keywords: amazon, deforestation, forest, vegetation
- entity: Brazil
- artifact_dir: tmp/earth-watch/brazil-amazon-deforestation-q2
- refresh_policy: scheduled_or_context_triggered
- last_status: pending_refresh

## chad-flood-water-2024

- country: Chad
- sdg: SDG6
- title: Did flood water extent materially change around N'Djamena?
- claim: Flood conditions around N'Djamena materially increased visible water coverage.
- place_query: N'Djamena, Chad
- mode: water_change
- bbox: 14.95,11.95,15.15,12.15
- before: 2024-05-01..2024-06-30
- after: 2024-10-15..2024-11-15
- keywords: chad, ndjamena, flood, water
- entity: Chad
- artifact_dir: tmp/earth-watch/chad-flood-water-2024
- refresh_policy: context_triggered_then_scheduled
- last_status: pending_refresh

## saudi-line-progress

- country: Saudi Arabia
- sdg: SDG9
- title: Is there visible construction progress at The Line?
- claim: Saudi Arabia is making visible land-use and construction progress at The Line / NEOM.
- place_query: The Line, Saudi Arabia
- mode: construction_change
- bbox: 36.96,28.05,37.08,28.16
- before: 2024-01-01..2024-03-31
- after: 2025-01-01..2025-03-31
- keywords: saudi arabia, the line, neom, construction
- entity: Saudi Arabia
- artifact_dir: tmp/earth-watch/saudi-line-progress
- refresh_policy: context_supported_and_visual_refresh
- last_status: pending_refresh
