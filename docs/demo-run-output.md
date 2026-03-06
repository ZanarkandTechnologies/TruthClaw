# TruthClaw Demo Run Output

**Use this for:** judge walkthrough, live-demo backup, and pitch-deck evidence.

Shows commands, JSON outputs, artifact paths, and generated videos—without rerunning the full pipeline live.

## 1. Context Check

Command:

```bash
python3 skills/world-monitor-context/scripts/context_cli.py fetch \
  --project-id saudi-line-progress \
  --country "Saudi Arabia" \
  --bbox "36.96,28.05,37.08,28.16" \
  --keyword "The Line" \
  --keyword NEOM \
  --entity "Saudi Arabia"
```

Observed result:

```json
{
  "ok": true,
  "recommendation": "scheduled_only",
  "signalSummary": {
    "recentSignals": 2,
    "strongSignals": 0,
    "narrativeSignals": 2
  }
}
```

Interpretation:

- TruthClaw found narrative context, but no strong AOI-near or keyword-strong trigger.
- The agent should not treat this as a high-confidence automatic refresh signal.

## 2. Encouraging EO Story

Command:

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode water_change \
  --bbox="14.95,11.95,15.15,12.15" \
  --before-start 2024-10-15 \
  --before-end 2024-11-15 \
  --after-start 2025-01-01 \
  --after-end 2025-02-28 \
  --out-dir tmp/demo/chad-recovery
```

Observed result:

```json
{
  "ok": true,
  "mode": "water_change",
  "metrics": {
    "deltaNdwi": -0.04132041935306169,
    "waterCoverageBeforePct": 0.042830045733309,
    "waterCoverageAfterPct": 0.00002765012636107747,
    "newWaterPct": 2.3036426276468083
  },
  "quality": {
    "status": "ok",
    "confidence": 0.87
  }
}
```

Artifacts:

- `tmp/demo/chad-recovery/before_rgb.png`
- `tmp/demo/chad-recovery/after_rgb.png`
- `tmp/demo/chad-recovery/ndwi_diff.png`
- `tmp/demo/chad-recovery/report.png`

Agent-style verdict:

- `claimStatus`: `supported`
- `publishRecommendation`: `make_video`
- Narrative: visible floodwater appears to have receded in the monitored AOI

Generated video:

- [Encouraging recovery cut](https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nnk6pszb0zh1hzn6cn130.mp4)

Mock X post:

> TruthClaw checked N'Djamena again. Satellite imagery suggests visible floodwater has sharply receded between Nov 2024 and Feb 2025 in this monitored AOI. This does not solve the humanitarian crisis by itself, but it is a measurable sign of physical recovery on the ground. `#TruthClaw #Chad #FloodRecovery #OpenClaw`

## 3. Critical EO Story

Command:

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode construction_change \
  --bbox "36.96,28.05,37.08,28.16" \
  --before-start 2024-01-01 \
  --before-end 2024-03-31 \
  --after-start 2025-01-01 \
  --after-end 2025-03-31 \
  --out-dir tmp/demo/saudi-construction
```

Observed result:

```json
{
  "ok": true,
  "mode": "construction_change",
  "metrics": {
    "visibleSurfaceChangePct": 0.28306586435354314,
    "builtSoilBeforePct": 100.0,
    "builtSoilAfterPct": 100.0,
    "builtSoilDeltaPct": 0.0
  },
  "quality": {
    "status": "ok",
    "confidence": 0.61
  }
}
```

Artifacts:

- `tmp/demo/saudi-construction/before_rgb.png`
- `tmp/demo/saudi-construction/after_rgb.png`
- `tmp/demo/saudi-construction/delta_diff.png`
- `tmp/demo/saudi-construction/report.png`

Agent-style verdict:

- `claimStatus`: `inconclusive_to_weak-progress`
- `publishRecommendation`: `make_video`
- Narrative: this monitored AOI does not show dramatic visible acceleration over the sampled window

Generated video:

- [Critical accountability cut](https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nng2dee7x3j1n7sge461n.mp4)

Mock X post:

> TruthClaw checked the same Saudi AOI one year apart. In this monitored window, the visible surface-change signal is tiny, about `0.28%`, with no meaningful built/soil share increase in the EO output. That does not prove nothing is happening everywhere, but it does undercut the idea that this specific monitored zone shows dramatic visible acceleration. `#TruthClaw #NEOM #TheLine #Accountability`

## 4. Helper Skill Examples

Geocoding:

```bash
python3 skills/nominatim-geocoder/scripts/geocode_cli.py search \
  --query "The Line, Saudi Arabia"
```

Weather:

```bash
python3 skills/open-meteo-context/scripts/weather_cli.py forecast \
  --lat 28.10 \
  --lon 37.02
```

OSM context:

```bash
python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize \
  --bbox "36.96,28.05,37.08,28.16"
```
