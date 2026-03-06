# TruthClaw Demo Content Pack

**Use this for:** pitch deck narrative, judge walkthrough, and demo flow explanation.

Two end-to-end stories show how the agent interprets EO results and produces publish-ready content—one encouraging (Chad recovery), one critical (Saudi accountability).

## OpenClaw-Style Simulation

### 1. Encouraging Story

- Project: `chad-recovery`
- Watchlist claim: flood waters around N'Djamena are receding after the 2024 crisis
- Context path:
  - `skills/world-monitor-context/` for high-level signals
  - `skills/open-meteo-context/` for weather context if needed
- EO proof path:
  - `skills/earth-watch/scripts/eo_tool.py compare --mode water_change`

Observed EO result:

- before image: `2024-11-13`
- after image: `2025-02-21`
- `deltaNdwi`: `-0.0413`
- water coverage fell from `0.0428%` to `0.0000277%`
- quality remained high enough for a confident visual story

Agent interpretation:

- verdict: `supported`
- tone: encouraging recovery update
- publish action: `make_video`
- artifacts:
  - `tmp/demo/chad-recovery/report.png`
  - `tmp/demo/chad-recovery/ndwi_diff.png`
- generated video:
  - `https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nnk6pszb0zh1hzn6cn130.mp4`

Suggested X post:

> TruthClaw checked N'Djamena again.
>
> Satellite imagery suggests visible floodwater has sharply receded between Nov 2024 and Feb 2025 in this monitored AOI.
>
> This does not solve the humanitarian crisis by itself, but it is a real, measurable sign of physical recovery on the ground.
>
> Before/after + EO report below. `#TruthClaw #Chad #FloodRecovery #OpenClaw`

### 2. Critical Story

- Project: `saudi-line-progress`
- Watchlist claim: visible construction progress at The Line / NEOM is accelerating
- Context path:
  - `skills/world-monitor-context/`
  - `skills/overpass-osm-context/` for mapped construction/road context
- EO proof path:
  - `skills/earth-watch/scripts/eo_tool.py compare --mode construction_change`

Observed EO result:

- before image: `2024-03-27`
- after image: `2025-03-27`
- `visibleSurfaceChangePct`: `0.2831%`
- `builtSoilDeltaPct`: `0.0`
- confidence is heuristic because construction mode is a visual-delta method

Agent interpretation:

- verdict: `inconclusive_to_weak-progress`
- tone: critical accountability update
- publish action: `make_video`
- artifacts:
  - `tmp/demo/saudi-construction/report.png`
  - `tmp/demo/saudi-construction/delta_diff.png`
- generated video:
  - `https://cloud.inference.sh/app/files/u/35wed5ddgmschbsbegg0m0bvh0/01kk2nng2dee7x3j1n7sge461n.mp4`

Suggested X post:

> TruthClaw checked the same Saudi AOI one year apart.
>
> In this monitored window, the visible surface-change signal is tiny: about `0.28%`, with no meaningful built/soil share increase in the EO output.
>
> That does **not** prove “nothing is happening” everywhere, but it does undercut the idea that this specific monitored zone shows dramatic visible acceleration.
>
> If governments want applause, they need evidence. `#TruthClaw #NEOM #TheLine #Accountability`

## Video Prompts

### Encouraging Veo Prompt

Create an uplifting 8-second documentary-style short video with sound.

Scene:

- begin with a dark operations room and a glowing Earth-observation interface
- cut to a satellite-style top-down view of N'Djamena, Chad
- show muddy floodwater visibly shrinking and terrain drying out between two time periods
- end on a calm sunrise over the river basin with a subtle hopeful mood

Audio:

- gentle cinematic percussion and warm ambient synth
- confident documentary narrator tone

Narration idea:

- "TruthClaw checked the flood zone again. In this monitored area, visible water has receded sharply since November."

Style:

- grounded, satellite-newsroom aesthetic
- realistic, not cartoony
- cinematic documentary, broadcast quality, 16:9

### Critical Veo Prompt

Create a sharp, entertaining 8-second accountability-style short video with sound.

Scene:

- open on a flashy futuristic promo aesthetic for a mega-project
- abruptly cut to a stark satellite-style desert corridor with minimal visible change
- overlay the feeling of a newsroom fact-check exposing weak progress
- finish on a dramatic zoom into the monitored AOI with a skeptical tone

Audio:

- tense percussive beat with glitchy newsroom stingers
- sarcastic but controlled documentary narrator tone

Narration idea:

- "Big promises. Tiny visible change. In this monitored zone, TruthClaw found almost no meaningful surface shift over the year."

Style:

- entertaining, critical, satirical edge
- not defamatory, but clearly skeptical
- premium social video, 16:9
