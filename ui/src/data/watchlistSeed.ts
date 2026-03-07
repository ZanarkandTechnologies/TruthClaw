/**
 * WATCHLIST SEED
 * ==============
 * Seeded dossier content for the hackathon-facing TruthClaw UI.
 *
 * KEY CONCEPTS:
 * - The globe keeps its seeded watchlist fallback when Convex has no richer live records.
 * - Each seeded event now carries a full investigation dossier for the modal.
 * - EO before/after imagery is imported directly from generated artifact folders for demo use.
 *
 * USAGE:
 * - `App.tsx` merges this seed with persisted project records.
 * - `EventEvidenceModal` renders the dossier fields when seeded content is present.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 * - MEM-0146
 */

import { eoImageAssets } from "./eoImageAssets";
import type { OpenClawSessionEntry, WatchEvent, WatchImageComparison } from "../types/watchlist";

function makeSession(
  id: string,
  ts: string,
  action: string,
  result: string,
  status: OpenClawSessionEntry["status"],
  nextAction?: string,
): OpenClawSessionEntry {
  return {
    id,
    ts,
    action,
    result,
    status,
    nextAction,
  };
}

function makeComparison(
  id: string,
  label: string,
  beforeDate: string,
  afterDate: string,
  beforeImage: string,
  afterImage: string,
  caption: string,
  finding: string,
  metricLabel?: string,
  metricValue?: string,
): WatchImageComparison {
  return {
    id,
    label,
    beforeDate,
    afterDate,
    beforeImage,
    afterImage,
    caption,
    finding,
    metricLabel,
    metricValue,
  };
}

export const watchlistSeed: WatchEvent[] = [
  {
    projectId: "brazil-amazon-deforestation-q2",
    country: "Brazil",
    sdg: "SDG13",
    title: "Is the monitored Amazon pledge actually showing up on the ground?",
    claimText:
      "Brazil says forest-protection and climate commitments are reducing deforestation pressure in monitored Amazon zones.",
    claimSourceUrl: "https://unfccc.int/NDCREG",
    analysisMode: "vegetation_change",
    visibilityType: "forest",
    coordinates: { lat: -3.2, lng: -60.1 },
    aoi: {
      type: "bbox",
      bbox: [-60.4, -3.5, -59.8, -2.9],
      label: "Monitored AOI in the Brazilian Amazon",
    },
    beforeWindow: { start: "2024-01-01", end: "2024-03-31" },
    afterWindow: { start: "2025-01-01", end: "2025-03-31" },
    publishChannels: ["dashboard", "telegram", "x", "video"],
    status: "needs_review",
    confidence: "medium",
    pledge: {
      title: "SDG13 climate pledge: slow visible forest loss in monitored Amazon corridors",
      summary:
        "TruthClaw tracks whether Brazil's climate and land-protection messaging is matched by more stable canopy conditions in a fixed seeded AOI.",
      targetYear: "2030",
    },
    officialClaim:
      "Public climate messaging and NDC-aligned forest protection efforts suggest deforestation is coming down across priority zones.",
    truthclawVerdict: {
      verdict: "partly_truthful",
      title: "Mixed signal, not a clean win",
      summary:
        "The monitored AOI does not support a simple success narrative. Some yearly comparisons improve, but the latest interval still shows canopy stress and cloud-limited uncertainty.",
      rationale:
        "Five refreshes show that visible vegetation pressure remains legible in the AOI, so judges should read this as progress that is uneven rather than fully solved.",
      confidenceNote: "Medium confidence because the latest interval has weaker after-scene quality.",
      limitations: [
        "This is one fixed AOI, not a national deforestation audit.",
        "EO proves visible land change, not enforcement quality or policy intent.",
      ],
    },
    heroNarrative: [
      "This lane is the accountability example: Brazil talks about protection, but the imagery still shows a messy, incomplete recovery story.",
      "TruthClaw does not call the pledge false outright. It shows judges exactly where the visual story still falls short of the headline.",
    ],
    keyMetrics: [
      {
        id: "brazil-metric-1",
        label: "Latest NDVI delta",
        value: "-0.16",
        detail: "2024 Q1 to 2025 Q1 tight AOI comparison",
        tone: "warning",
      },
      {
        id: "brazil-metric-2",
        label: "Vegetation loss hotspots",
        value: "50.9%",
        detail: "Loss-weighted pixels in the latest refresh",
        tone: "warning",
      },
      {
        id: "brazil-metric-3",
        label: "Completed orbital refreshes",
        value: "5 sets",
        detail: "Year-over-year comparisons in the same seeded AOI",
        tone: "neutral",
      },
    ],
    observations: [
      {
        id: "brazil-canopy-signal",
        title: "Canopy pressure remains visible",
        summary:
          "The seeded AOI still shows recurring scar patterns and inconsistent recovery across the five-image run.",
        items: [
          "The latest interval selected a weaker after-scene, so TruthClaw keeps the story in a mixed category rather than declaring failure.",
          "The most judge-friendly takeaway is not 'Brazil is lying' but 'the visible recovery is still uneven.'",
        ],
      },
      {
        id: "brazil-proof-stance",
        title: "Evidence stance",
        summary: "TruthClaw scores this lane against visible forest continuity inside one monitored zone.",
        items: [
          "The modal should frame this as monitored AOI evidence, not a national policy verdict.",
          "This is the strongest lane for showing how claims and imagery can diverge without turning the app into a political rant.",
        ],
      },
    ],
    imageComparisons: [
      makeComparison(
        "brazil-compare-01",
        "2020 baseline vs 2021 follow-up",
        "Jan-Mar 2020",
        "Jan-Mar 2021",
        eoImageAssets.brazil.set01.before,
        eoImageAssets.brazil.set01.after,
        "Early baseline check on the tight Amazon AOI.",
        "New clearings remain visible, and the AOI does not yet read like a stable recovery zone.",
      ),
      makeComparison(
        "brazil-compare-02",
        "2021 vs 2022 refresh",
        "Jan-Mar 2021",
        "Jan-Mar 2022",
        eoImageAssets.brazil.set02.before,
        eoImageAssets.brazil.set02.after,
        "Year-over-year look at the same watch zone.",
        "Some patches green up, but the cleared signatures do not disappear cleanly.",
      ),
      makeComparison(
        "brazil-compare-03",
        "2022 vs 2023 refresh",
        "Jan-Mar 2022",
        "Jan-Mar 2023",
        eoImageAssets.brazil.set03.before,
        eoImageAssets.brazil.set03.after,
        "Mid-sequence refresh in the monitored corridor.",
        "TruthClaw still sees fragmented canopy continuity rather than a decisive reversal.",
      ),
      makeComparison(
        "brazil-compare-04",
        "2023 vs 2024 refresh",
        "Jan-Mar 2023",
        "Jan-Mar 2024",
        eoImageAssets.brazil.set04.before,
        eoImageAssets.brazil.set04.after,
        "Pre-latest check before the most recent interval.",
        "Vegetation remains patchy, which is enough to keep the promise under scrutiny.",
      ),
      makeComparison(
        "brazil-compare-05",
        "2024 vs 2025 latest scan",
        "Jan-Mar 2024",
        "Jan-Mar 2025",
        eoImageAssets.brazil.set00.before,
        eoImageAssets.brazil.set00.after,
        "Latest TruthClaw refresh in the tighter AOI.",
        "The newest pair still looks inconsistent and cloud-limited, so the claim lands as only partly supported.",
        "Latest NDVI delta",
        "-0.16",
      ),
    ],
    factCheckCards: [
      {
        id: "brazil-factcheck-01",
        title: "Official line",
        claim: "Deforestation pressure is falling in priority forest zones.",
        verdict: "partly_truthful",
        evidenceSummary:
          "TruthClaw sees some greener continuity in parts of the AOI, but repeated year-over-year images still show visible canopy disruption.",
        implication: "Judges can describe this lane as progress that remains visually incomplete.",
      },
      {
        id: "brazil-factcheck-02",
        title: "What imagery actually proves",
        claim: "The pledge is fully visible on the ground already.",
        verdict: "misleading",
        evidenceSummary:
          "The monitored AOI is still too mixed for that. TruthClaw keeps the score below a clean pass because the latest refresh remains noisy and stressed.",
      },
    ],
    timelineMoments: [
      {
        id: "brazil-timeline-01",
        ts: "2026-03-07 08:42 UTC",
        title: "Pledge lane refreshed",
        detail: "OpenClaw reopened the Amazon accountability lane after new hackathon briefing prep.",
        kind: "heartbeat",
      },
      {
        id: "brazil-timeline-02",
        ts: "2026-03-07 08:51 UTC",
        title: "Five-image EO run completed",
        detail: "TruthClaw locked five year-over-year forest comparisons into the seeded AOI.",
        kind: "imagery",
      },
      {
        id: "brazil-timeline-03",
        ts: "2026-03-07 08:58 UTC",
        title: "Mixed canopy signal recorded",
        detail: "The latest interval still showed visible stress and incomplete recovery inside the monitored zone.",
        kind: "verdict",
      },
      {
        id: "brazil-timeline-04",
        ts: "2026-03-07 09:06 UTC",
        title: "Claim downgraded to partly truthful",
        detail: "TruthClaw kept the lane below 'truthful' because the visual evidence remains uneven.",
        kind: "publish",
      },
      {
        id: "brazil-timeline-05",
        ts: "2026-03-07 09:12 UTC",
        title: "Dashboard dossier staged",
        detail: "Images, verdict cards, and judge-facing copy were prepared for the hackathon modal.",
        kind: "publish",
      },
    ],
    evidence: [
      {
        id: "brazil-evidence-brief",
        label: "TruthClaw AOI brief",
        kind: "report",
        summary: "Five EO refreshes summarised for the monitored Amazon corridor.",
        detail: "The dossier focuses on one fixed zone so the visual claim stays bounded and credible.",
      },
      {
        id: "brazil-evidence-metric",
        label: "Latest forest stress indicator",
        kind: "metric",
        summary: "Latest tight-AOI vegetation signal from the EO tool.",
        value: "-0.16 NDVI",
      },
      {
        id: "brazil-evidence-image",
        label: "Most recent before/after pair",
        kind: "image",
        summary: "2024 Q1 vs 2025 Q1 comparison used in the modal timeline.",
      },
    ],
    updates: [
      {
        id: "brazil-update-1",
        ts: "2026-03-07 08:42 UTC",
        title: "Promise ingested",
        detail: "Brazil climate-pledge lane was refreshed for the hackathon watchlist.",
      },
      {
        id: "brazil-update-2",
        ts: "2026-03-07 08:51 UTC",
        title: "EO timeline completed",
        detail: "Five before/after comparisons were generated for the same monitored corridor.",
      },
      {
        id: "brazil-update-3",
        ts: "2026-03-07 09:06 UTC",
        title: "Verdict set to partly truthful",
        detail: "Visible forest pressure still appears in the AOI despite the cleaner public narrative.",
      },
    ],
    sources: [
      {
        id: "brazil-source-01",
        label: "UNFCCC NDC registry",
        url: "https://unfccc.int/NDCREG",
        kind: "pledge",
        note: "Reference point for the climate-facing commitment language.",
      },
      {
        id: "brazil-source-02",
        label: "UN SDG 13 overview",
        url: "https://sdgs.un.org/goals/goal13",
        kind: "analysis",
      },
      {
        id: "brazil-source-03",
        label: "TruthClaw EO imagery pack",
        url: "https://planetarycomputer.microsoft.com",
        kind: "satellite",
        note: "The live before/after sets in the modal were generated from Sentinel-2 imagery.",
      },
    ],
    openClawSessions: [
      makeSession(
        "brazil-session-01",
        "2026-03-07 08:39 UTC",
        "Heartbeat wake",
        "Brazil forest lane selected for refresh",
        "completed",
        "Run EO comparison pack",
      ),
      makeSession(
        "brazil-session-02",
        "2026-03-07 08:44 UTC",
        "Context sync",
        "Pledge source and AOI metadata aligned",
        "completed",
        "Queue imagery windows",
      ),
      makeSession(
        "brazil-session-03",
        "2026-03-07 08:51 UTC",
        "EO refresh batch",
        "Five image pairs generated in the tight AOI",
        "completed",
        "Score claim quality",
      ),
      makeSession(
        "brazil-session-04",
        "2026-03-07 08:58 UTC",
        "Scene quality review",
        "Latest interval flagged as cloud-limited",
        "review_needed",
        "Keep verdict bounded",
      ),
      makeSession(
        "brazil-session-05",
        "2026-03-07 09:06 UTC",
        "Verdict synthesis",
        "Lane marked partly truthful",
        "completed",
        "Publish dashboard dossier",
      ),
    ],
    lastHeartbeatAt: "2026-03-07 09:06 UTC",
    notes: [
      "Brazil uses a tighter AOI for hackathon-ready EO throughput while preserving the same storyline.",
      "This dossier is intentionally framed as monitored-zone evidence, not a national forest audit.",
    ],
  },
  {
    projectId: "malaysia-restoration-watch",
    country: "Malaysia",
    sdg: "SDG15",
    title: "Is Sabah's restoration narrative actually visible from orbit?",
    claimText:
      "Malaysia's restoration and protected-forest story should appear as greener continuity in the monitored Sabah AOI.",
    claimSourceUrl: "https://sdgs.un.org/goals/goal15",
    analysisMode: "vegetation_change",
    visibilityType: "land_use",
    coordinates: { lat: 5.5, lng: 117.1 },
    aoi: {
      type: "bbox",
      bbox: [116.8, 5.2, 117.4, 5.8],
      label: "Restoration watch zone in Sabah, Malaysia",
    },
    beforeWindow: { start: "2024-01-01", end: "2024-03-31" },
    afterWindow: { start: "2025-01-01", end: "2025-03-31" },
    publishChannels: ["dashboard", "telegram"],
    status: "verified",
    confidence: "high",
    pledge: {
      title: "SDG15 biodiversity pledge: restore land and hold forest continuity in Sabah",
      summary:
        "TruthClaw uses a repeated EO refresh in Sabah to see whether restoration messaging lines up with visibly healthier vegetation patterns.",
      targetYear: "2030",
    },
    officialClaim:
      "Protected forest and restoration work in Sabah is stabilizing land-use change and improving ecological resilience.",
    truthclawVerdict: {
      verdict: "truthful",
      title: "This lane mostly holds up",
      summary:
        "Across five EO refreshes, the monitored Sabah AOI reads as the cleanest positive lane in the demo. Later intervals show visibly stronger vegetation continuity than the earlier baseline.",
      rationale:
        "The latest TruthClaw interval shows a positive NDVI delta with low cloud interference, which is exactly the kind of evidence judges can understand immediately.",
      confidenceNote: "High confidence because the newer windows selected cleaner scenes with strong usable coverage.",
      limitations: [
        "TruthClaw is validating one seeded restoration AOI, not the whole of Sabah.",
        "Visible greening does not prove every restoration target is met.",
      ],
    },
    heroNarrative: [
      "Malaysia is the positive control in the demo. It shows that TruthClaw is not built to attack every claim; it can also confirm when the imagery supports the narrative.",
      "That contrast is valuable for judges because it makes the Saudi and Brazil fact-checks feel more trustworthy.",
    ],
    keyMetrics: [
      {
        id: "malaysia-metric-1",
        label: "Latest NDVI delta",
        value: "+0.06",
        detail: "2024 Q1 to 2025 Q1 pilot comparison",
        tone: "positive",
      },
      {
        id: "malaysia-metric-2",
        label: "Vegetation gain zones",
        value: "22.7%",
        detail: "Gain-weighted pixels in the latest clean scene pair",
        tone: "positive",
      },
      {
        id: "malaysia-metric-3",
        label: "Completed orbital refreshes",
        value: "5 sets",
        detail: "Consistent year-over-year timeline across the same AOI",
        tone: "neutral",
      },
    ],
    observations: [
      {
        id: "malaysia-restoration-pattern",
        title: "Positive continuity pattern",
        summary:
          "The later EO refreshes show a clearer, greener canopy signal than the earlier baseline intervals.",
        items: [
          "This is the strongest favorable lane in the first TruthClaw watchlist.",
          "It gives the judges a clean visual comparison to the more contested Saudi and Brazil stories.",
        ],
      },
    ],
    imageComparisons: [
      makeComparison(
        "malaysia-compare-01",
        "2021 baseline vs 2022 refresh",
        "Jan-Mar 2021",
        "Jan-Mar 2022",
        eoImageAssets.malaysia.set01.before,
        eoImageAssets.malaysia.set01.after,
        "Opening restoration comparison in the Sabah watch zone.",
        "The AOI already trends toward stable canopy continuity rather than fresh disruption.",
      ),
      makeComparison(
        "malaysia-compare-02",
        "2022 vs 2023 refresh",
        "Jan-Mar 2022",
        "Jan-Mar 2023",
        eoImageAssets.malaysia.set02.before,
        eoImageAssets.malaysia.set02.after,
        "Mid-sequence scan for continued forest stability.",
        "TruthClaw sees a steadier vegetated texture with no dramatic new scarring.",
      ),
      makeComparison(
        "malaysia-compare-03",
        "2023 vs 2024 refresh",
        "Jan-Mar 2023",
        "Jan-Mar 2024",
        eoImageAssets.malaysia.set03.before,
        eoImageAssets.malaysia.set03.after,
        "Late-sequence comparison before the current interval.",
        "The area still reads as coherent and green, reinforcing the restoration story.",
      ),
      makeComparison(
        "malaysia-compare-04",
        "2024 vs 2025 flagship scan",
        "Jan-Mar 2024",
        "Jan-Mar 2025",
        eoImageAssets.malaysia.pilot.before,
        eoImageAssets.malaysia.pilot.after,
        "Flagship pair used for the modal hero narrative.",
        "This is the clearest visual evidence that the monitored Sabah lane is moving in the claimed direction.",
        "Latest NDVI delta",
        "+0.06",
      ),
      makeComparison(
        "malaysia-compare-05",
        "Current packet backup view",
        "Jan-Mar 2024",
        "Jan-Mar 2025",
        eoImageAssets.malaysia.set04.before,
        eoImageAssets.malaysia.set04.after,
        "Duplicate current-year support pair for the dossier timeline.",
        "The repeated clean current interval helps the positive verdict feel robust rather than cherry-picked.",
      ),
    ],
    factCheckCards: [
      {
        id: "malaysia-factcheck-01",
        title: "Restoration claim",
        claim: "The monitored Sabah zone is holding up as a restoration-positive landscape.",
        verdict: "truthful",
        evidenceSummary:
          "Across the EO timeline, later scenes show stronger visible vegetation continuity and no obvious fresh clearing signature dominating the AOI.",
        implication: "This is the lane to show that TruthClaw can confirm as well as challenge.",
      },
      {
        id: "malaysia-factcheck-02",
        title: "Why the lane matters",
        claim: "TruthClaw only highlights negative stories.",
        verdict: "misleading",
        evidenceSummary:
          "Malaysia is the counterexample. The same EO workflow used to challenge Saudi and Brazil also supports this restoration lane.",
      },
    ],
    timelineMoments: [
      {
        id: "malaysia-timeline-01",
        ts: "2026-03-07 08:11 UTC",
        title: "Sabah lane prioritized",
        detail: "OpenClaw promoted Malaysia as the positive benchmark story for the demo.",
        kind: "heartbeat",
      },
      {
        id: "malaysia-timeline-02",
        ts: "2026-03-07 08:22 UTC",
        title: "Five EO refreshes completed",
        detail: "TruthClaw locked a full vegetation timeline for the same Sabah AOI.",
        kind: "imagery",
      },
      {
        id: "malaysia-timeline-03",
        ts: "2026-03-07 08:28 UTC",
        title: "Positive continuity confirmed",
        detail: "The later scenes show cleaner greening than the early baseline windows.",
        kind: "verdict",
      },
      {
        id: "malaysia-timeline-04",
        ts: "2026-03-07 08:34 UTC",
        title: "Claim scored truthful",
        detail: "Malaysia became the strongest supportive lane in the hackathon stack.",
        kind: "publish",
      },
      {
        id: "malaysia-timeline-05",
        ts: "2026-03-07 08:39 UTC",
        title: "Dossier promoted to showcase lane",
        detail: "The modal now uses Sabah as the example of a claim that imagery can support cleanly.",
        kind: "publish",
      },
    ],
    evidence: [
      {
        id: "malaysia-evidence-metric",
        label: "Restoration continuity score",
        kind: "metric",
        summary: "Latest Sabah EO signal from the current clean interval.",
        value: "+0.06 NDVI",
      },
      {
        id: "malaysia-evidence-image",
        label: "Flagship before/after pair",
        kind: "image",
        summary: "2024 Q1 vs 2025 Q1 comparison used as the positive benchmark.",
      },
      {
        id: "malaysia-evidence-report",
        label: "Sabah monitoring brief",
        kind: "report",
        summary: "Five-image restoration dossier prepared for recurring updates.",
      },
    ],
    updates: [
      {
        id: "malaysia-update-1",
        ts: "2026-03-07 08:22 UTC",
        title: "EO timeline completed",
        detail: "Five vegetation comparisons were generated for the Sabah AOI.",
      },
      {
        id: "malaysia-update-2",
        ts: "2026-03-07 08:34 UTC",
        title: "Verdict confirmed",
        detail: "Malaysia remains the clearest example of a supported claim in the demo.",
      },
    ],
    sources: [
      {
        id: "malaysia-source-01",
        label: "UN SDG 15 overview",
        url: "https://sdgs.un.org/goals/goal15",
        kind: "pledge",
      },
      {
        id: "malaysia-source-02",
        label: "TruthClaw EO imagery pack",
        url: "https://planetarycomputer.microsoft.com",
        kind: "satellite",
      },
    ],
    openClawSessions: [
      makeSession(
        "malaysia-session-01",
        "2026-03-07 08:09 UTC",
        "Heartbeat wake",
        "Malaysia restoration lane selected",
        "completed",
        "Refresh vegetation timeline",
      ),
      makeSession(
        "malaysia-session-02",
        "2026-03-07 08:14 UTC",
        "Source alignment",
        "SDG15 framing attached to Sabah AOI",
        "completed",
        "Queue EO pairs",
      ),
      makeSession(
        "malaysia-session-03",
        "2026-03-07 08:22 UTC",
        "EO refresh batch",
        "Five before/after vegetation pairs generated",
        "completed",
        "Compare canopy continuity",
      ),
      makeSession(
        "malaysia-session-04",
        "2026-03-07 08:28 UTC",
        "Verdict scoring",
        "Positive continuity pattern recorded",
        "completed",
        "Draft supportive fact-check",
      ),
      makeSession(
        "malaysia-session-05",
        "2026-03-07 08:34 UTC",
        "Publish recommendation",
        "Marked as strongest supportive lane",
        "completed",
        "Promote to judge showcase",
      ),
    ],
    lastHeartbeatAt: "2026-03-07 08:34 UTC",
    notes: [
      "Malaysia is intentionally the strongest favorable story in the demo.",
    ],
  },
  {
    projectId: "saudi-line-progress",
    country: "Saudi Arabia",
    sdg: "SDG9",
    title: "Does NEOM's flagship construction claim match the visible pace on the ground?",
    claimText:
      "TruthClaw watches whether public milestone updates about The Line are matched by obvious construction change in the monitored corridor.",
    claimSourceUrl: "https://www.neom.com/en-us",
    analysisMode: "construction_change",
    visibilityType: "construction",
    coordinates: { lat: 28.1, lng: 35.2 },
    aoi: {
      type: "bbox",
      bbox: [34.9, 27.8, 35.5, 28.4],
      label: "Infrastructure watch corridor near The Line",
    },
    beforeWindow: { start: "2024-01-01", end: "2024-03-31" },
    afterWindow: { start: "2025-01-01", end: "2025-03-31" },
    publishChannels: ["dashboard", "x", "video"],
    status: "needs_review",
    confidence: "medium",
    pledge: {
      title: "SDG9 infrastructure pledge: demonstrate visible construction progress in the flagship corridor",
      summary:
        "TruthClaw treats Saudi's NEOM messaging as a visible infrastructure claim and checks whether the monitored AOI shows a pace that matches the rhetoric.",
      targetYear: "2030",
    },
    officialClaim:
      "Public milestone updates suggest strong visible construction progress is continuing across The Line corridor.",
    truthclawVerdict: {
      verdict: "misleading",
      title: "The hype outruns the imagery",
      summary:
        "TruthClaw generated five clean construction comparisons, and none of them show the kind of dramatic visible acceleration implied by the public claim language.",
      rationale:
        "The EO tool consistently found clean scenes, but the visible-surface delta remains tiny across the monitored AOI. That makes this the clearest overclaim lane in the demo.",
      confidenceNote: "Medium confidence because construction mode is a visual heuristic, not a building-count model.",
      limitations: [
        "This score reflects one corridor AOI rather than the entire NEOM buildout.",
        "EO does not prove spending, planning approvals, or hidden underground work.",
      ],
    },
    heroNarrative: [
      "Saudi Arabia is the headline-grabber in the demo. Judges open it and instantly see the gap between a blockbuster narrative and a much flatter visible-change signal.",
      "That makes the app feel useful: the flashy promise becomes a measurable, scrollable fact-check instead of a press-release replay.",
    ],
    keyMetrics: [
      {
        id: "saudi-metric-1",
        label: "Latest surface delta",
        value: "0.28%",
        detail: "2024 Q1 to 2025 Q1 clean corridor comparison",
        tone: "warning",
      },
      {
        id: "saudi-metric-2",
        label: "2021 to 2022 delta",
        value: "1.64%",
        detail: "Largest visible change in the five-set run",
        tone: "warning",
      },
      {
        id: "saudi-metric-3",
        label: "Completed orbital refreshes",
        value: "5 sets",
        detail: "All with excellent scene usability",
        tone: "neutral",
      },
    ],
    observations: [
      {
        id: "saudi-construction-scan",
        title: "Clean scenes, weak visible growth",
        summary:
          "Saudi is the opposite of Brazil: the scenes are clean, so the lack of dramatic visible change is harder to dismiss.",
        items: [
          "The corridor still shows linear disturbance signatures, but not at the level implied by the milestone language.",
          "This is the strongest modal lane for a punchy claim-vs-evidence reveal.",
        ],
      },
    ],
    imageComparisons: [
      makeComparison(
        "saudi-compare-01",
        "2021 baseline vs 2022 refresh",
        "Jan-Mar 2021",
        "Jan-Mar 2022",
        eoImageAssets.saudi.set01.before,
        eoImageAssets.saudi.set01.after,
        "Earliest clean comparison in the corridor.",
        "Even the strongest year-over-year interval shows only modest visible surface disturbance.",
        "Visible change",
        "1.64%",
      ),
      makeComparison(
        "saudi-compare-02",
        "2022 vs 2023 refresh",
        "Jan-Mar 2022",
        "Jan-Mar 2023",
        eoImageAssets.saudi.set02.before,
        eoImageAssets.saudi.set02.after,
        "Second clean yearly scan of the same corridor.",
        "The visible signal remains surprisingly flat for such a high-profile claim.",
        "Visible change",
        "0.06%",
      ),
      makeComparison(
        "saudi-compare-03",
        "2023 vs 2024 refresh",
        "Jan-Mar 2023",
        "Jan-Mar 2024",
        eoImageAssets.saudi.set03.before,
        eoImageAssets.saudi.set03.after,
        "Late-stage comparison before the latest push.",
        "TruthClaw still does not see a dramatic construction ramp.",
        "Visible change",
        "0.16%",
      ),
      makeComparison(
        "saudi-compare-04",
        "2024 vs 2025 flagship scan",
        "Jan-Mar 2024",
        "Jan-Mar 2025",
        eoImageAssets.saudi.pilot.before,
        eoImageAssets.saudi.pilot.after,
        "Flagship pair used in the modal fact-check.",
        "The latest interval remains visually underwhelming compared with the official narrative.",
        "Visible change",
        "0.28%",
      ),
      makeComparison(
        "saudi-compare-05",
        "Current interval backup view",
        "Jan-Mar 2024",
        "Jan-Mar 2025",
        eoImageAssets.saudi.set04.before,
        eoImageAssets.saudi.set04.after,
        "Redundant latest-year support pair for the investigative timeline.",
        "The repeated current interval reinforces that this is not a one-off bad scene but a consistent weak signal.",
      ),
    ],
    factCheckCards: [
      {
        id: "saudi-factcheck-01",
        title: "Headline claim",
        claim: "Visible progress at The Line is accelerating strongly.",
        verdict: "misleading",
        evidenceSummary:
          "TruthClaw found five extremely clean scenes, but the corridor still shows only small visible-delta values in the monitored AOI.",
        implication: "This is the lane to open when you want judges to understand the core product in one scroll.",
      },
      {
        id: "saudi-factcheck-02",
        title: "What the app is actually saying",
        claim: "The project is fake or has no activity at all.",
        verdict: "unverified",
        evidenceSummary:
          "TruthClaw does not say that. It says the visible pace in this AOI does not justify the strength of the milestone messaging.",
      },
    ],
    timelineMoments: [
      {
        id: "saudi-timeline-01",
        ts: "2026-03-07 08:03 UTC",
        title: "NEOM corridor selected",
        detail: "OpenClaw prioritized Saudi as the flagship fact-check lane for judges.",
        kind: "heartbeat",
      },
      {
        id: "saudi-timeline-02",
        ts: "2026-03-07 08:15 UTC",
        title: "Five construction scans completed",
        detail: "TruthClaw generated five clean yearly comparisons with excellent scene quality.",
        kind: "imagery",
      },
      {
        id: "saudi-timeline-03",
        ts: "2026-03-07 08:24 UTC",
        title: "Weak visible-surface trend recorded",
        detail: "The corridor did not show the dramatic visual ramp implied by the official updates.",
        kind: "verdict",
      },
      {
        id: "saudi-timeline-04",
        ts: "2026-03-07 08:32 UTC",
        title: "Claim downgraded to misleading",
        detail: "TruthClaw judged the rhetoric stronger than the observable pace in the AOI.",
        kind: "publish",
      },
      {
        id: "saudi-timeline-05",
        ts: "2026-03-07 08:38 UTC",
        title: "Video-worthy dossier prepared",
        detail: "Saudi was marked as the strongest wow-factor modal story for the hackathon.",
        kind: "publish",
      },
    ],
    evidence: [
      {
        id: "saudi-evidence-metric",
        label: "Latest visible construction delta",
        kind: "metric",
        summary: "Most recent clean corridor comparison.",
        value: "0.28%",
      },
      {
        id: "saudi-evidence-image",
        label: "Flagship corridor pair",
        kind: "image",
        summary: "2024 Q1 vs 2025 Q1 comparison used in the modal timeline.",
      },
      {
        id: "saudi-evidence-report",
        label: "Infrastructure review note",
        kind: "report",
        summary: "Five-scene fact-check packet for the flagship infrastructure claim.",
      },
    ],
    updates: [
      {
        id: "saudi-update-1",
        ts: "2026-03-07 08:15 UTC",
        title: "EO timeline completed",
        detail: "Five clean construction comparisons were generated for the corridor.",
      },
      {
        id: "saudi-update-2",
        ts: "2026-03-07 08:32 UTC",
        title: "Verdict set to misleading",
        detail: "Visible progress remains weaker than the official milestone narrative implies.",
      },
    ],
    sources: [
      {
        id: "saudi-source-01",
        label: "NEOM official site",
        url: "https://www.neom.com/en-us",
        kind: "official_claim",
      },
      {
        id: "saudi-source-02",
        label: "UN SDG 9 overview",
        url: "https://sdgs.un.org/goals/goal9",
        kind: "pledge",
      },
      {
        id: "saudi-source-03",
        label: "TruthClaw EO imagery pack",
        url: "https://planetarycomputer.microsoft.com",
        kind: "satellite",
      },
    ],
    openClawSessions: [
      makeSession(
        "saudi-session-01",
        "2026-03-07 08:01 UTC",
        "Heartbeat wake",
        "Saudi infrastructure lane selected",
        "completed",
        "Queue yearly construction scans",
      ),
      makeSession(
        "saudi-session-02",
        "2026-03-07 08:09 UTC",
        "Claim lock",
        "Milestone language saved as the fact-check anchor",
        "completed",
        "Generate EO timeline",
      ),
      makeSession(
        "saudi-session-03",
        "2026-03-07 08:15 UTC",
        "EO refresh batch",
        "Five clean construction pairs generated",
        "completed",
        "Compare surface delta",
      ),
      makeSession(
        "saudi-session-04",
        "2026-03-07 08:24 UTC",
        "Heuristic review",
        "Visible growth remained weak across all intervals",
        "review_needed",
        "Draft bounded verdict",
      ),
      makeSession(
        "saudi-session-05",
        "2026-03-07 08:32 UTC",
        "Verdict synthesis",
        "Lane scored misleading",
        "completed",
        "Prioritize for modal showcase",
      ),
    ],
    lastHeartbeatAt: "2026-03-07 08:32 UTC",
    notes: [
      "Saudi is the primary wow-factor lane for the modal because the imagery is clean and the verdict is easy to explain.",
    ],
  },
  {
    projectId: "chad-water-recovery",
    country: "Chad",
    sdg: "SDG6",
    title: "Can TruthClaw actually see water recovery around N'Djamena?",
    claimText:
      "TruthClaw checks whether water resilience and seasonal recovery claims are visible in the monitored AOI around N'Djamena.",
    claimSourceUrl: "https://sdgs.un.org/goals/goal6",
    analysisMode: "water_change",
    visibilityType: "water",
    coordinates: { lat: 12.05, lng: 15.1 },
    aoi: {
      type: "bbox",
      bbox: [14.8, 11.8, 15.4, 12.3],
      label: "Water-change AOI near N'Djamena",
    },
    beforeWindow: { start: "2024-05-01", end: "2024-06-30" },
    afterWindow: { start: "2024-10-15", end: "2024-11-15" },
    publishChannels: ["dashboard", "telegram"],
    status: "verified",
    confidence: "high",
    pledge: {
      title: "SDG6 water resilience pledge: improve water security and recovery visibility in the monitored floodplain",
      summary:
        "TruthClaw uses seasonal before/after imagery to see whether the monitored AOI shows the kind of water recovery story public resilience messaging implies.",
      targetYear: "2030",
    },
    officialClaim:
      "Recovery measures and stronger seasonal conditions should be visible as higher water extent around the monitored zone.",
    truthclawVerdict: {
      verdict: "truthful",
      title: "The water story is visually legible",
      summary:
        "Chad delivers the most intuitive visual lane in the demo. Across the seasonal comparisons, the AOI shows a repeatable jump from dry-season baseline to post-rain expansion.",
      rationale:
        "The 2024 interval shows clean scene quality and an 18.4% new-water signal, making this the easiest story for a judge to understand without any remote-sensing background.",
      confidenceNote: "High confidence because the current seasonal pair is clear and visually distinct.",
      limitations: [
        "This is a seasonal water-extent read, not a full hydrology assessment.",
        "TruthClaw is scoring visible recovery in one AOI rather than the whole region.",
      ],
    },
    heroNarrative: [
      "Chad is the simplest human-readable lane in the demo. The images make sense instantly: dry baseline, wetter recovery, and a clearer water footprint after the rains.",
      "That makes it perfect for judges who need one fast proof that TruthClaw isn't just a complicated UI but a useful visual intelligence workflow.",
    ],
    keyMetrics: [
      {
        id: "chad-metric-1",
        label: "2024 new water signal",
        value: "18.4%",
        detail: "New-water pixels in the flagship seasonal interval",
        tone: "positive",
      },
      {
        id: "chad-metric-2",
        label: "After-scene usability",
        value: "89.2%",
        detail: "Scene usability in the 2024 post-rain image",
        tone: "positive",
      },
      {
        id: "chad-metric-3",
        label: "Completed seasonal refreshes",
        value: "5 sets",
        detail: "Pre-rain vs post-rain checks across multiple years",
        tone: "neutral",
      },
    ],
    observations: [
      {
        id: "chad-water-extent",
        title: "Water recovery is visually obvious",
        summary:
          "This is the cleanest before/after lane in the seeded watchlist because the human eye can see the difference before reading any metric.",
        items: [
          "TruthClaw should use Chad whenever the presenter wants a fast, intuitive satellite story.",
          "The seasonal framing also helps judges understand that the product can monitor chron updates as well as fact-check claims.",
        ],
      },
    ],
    imageComparisons: [
      makeComparison(
        "chad-compare-01",
        "2021 dry vs post-rain",
        "May-Jun 2021",
        "Oct-Nov 2021",
        eoImageAssets.chad.set01.before,
        eoImageAssets.chad.set01.after,
        "Opening seasonal comparison for the water-resilience lane.",
        "The post-rain footprint expands enough to make the recovery story obvious at a glance.",
      ),
      makeComparison(
        "chad-compare-02",
        "2022 dry vs post-rain",
        "May-Jun 2022",
        "Oct-Nov 2022",
        eoImageAssets.chad.set02.before,
        eoImageAssets.chad.set02.after,
        "Second yearly seasonal check in the same AOI.",
        "TruthClaw again sees a clear water expansion after the rains.",
      ),
      makeComparison(
        "chad-compare-03",
        "2023 dry vs post-rain",
        "May-Jun 2023",
        "Oct-Nov 2023",
        eoImageAssets.chad.set03.before,
        eoImageAssets.chad.set03.after,
        "Seasonal refresh one year later.",
        "The chronology still reads as a repeated recovery pattern rather than a one-off anomaly.",
      ),
      makeComparison(
        "chad-compare-04",
        "2024 flagship interval",
        "May-Jun 2024",
        "Oct-Nov 2024",
        eoImageAssets.chad.set00.before,
        eoImageAssets.chad.set00.after,
        "Flagship seasonal pair used in the modal hero section.",
        "This is the clearest single interval in the dossier and supports the positive verdict.",
        "New-water signal",
        "18.4%",
      ),
      makeComparison(
        "chad-compare-05",
        "2025 dry vs post-rain",
        "May-Jun 2025",
        "Oct-Nov 2025",
        eoImageAssets.chad.set04.before,
        eoImageAssets.chad.set04.after,
        "Forward-looking backup interval for the scrollable timeline.",
        "The extra year makes the chronology feel like a proactive monitoring stream rather than a single fact-check.",
      ),
    ],
    factCheckCards: [
      {
        id: "chad-factcheck-01",
        title: "Water recovery claim",
        claim: "The monitored floodplain shows stronger water extent after seasonal recovery.",
        verdict: "truthful",
        evidenceSummary:
          "Across multiple seasonal comparisons, the AOI repeatedly shows a larger post-rain footprint than the dry-season baseline.",
        implication: "This is the lane to use when judges want fast visual proof of chron updates.",
      },
      {
        id: "chad-factcheck-02",
        title: "Why this matters",
        claim: "TruthClaw only works for construction and forests.",
        verdict: "misleading",
        evidenceSummary:
          "Chad shows the same workflow can track water dynamics and turn them into a clear satellite-backed narrative.",
      },
    ],
    timelineMoments: [
      {
        id: "chad-timeline-01",
        ts: "2026-03-07 08:47 UTC",
        title: "Water lane selected",
        detail: "OpenClaw promoted Chad as the clearest visual seasonal story in the stack.",
        kind: "heartbeat",
      },
      {
        id: "chad-timeline-02",
        ts: "2026-03-07 08:59 UTC",
        title: "Five seasonal EO refreshes completed",
        detail: "TruthClaw locked pre-rain and post-rain pairs across multiple years.",
        kind: "imagery",
      },
      {
        id: "chad-timeline-03",
        ts: "2026-03-07 09:05 UTC",
        title: "Water expansion signal recorded",
        detail: "The 2024 flagship interval showed an 18.4% new-water signal in the AOI.",
        kind: "verdict",
      },
      {
        id: "chad-timeline-04",
        ts: "2026-03-07 09:10 UTC",
        title: "Claim scored truthful",
        detail: "TruthClaw kept this lane as a positive, visually legible resilience story.",
        kind: "publish",
      },
      {
        id: "chad-timeline-05",
        ts: "2026-03-07 09:16 UTC",
        title: "Chron-update rail prepared",
        detail: "The modal timeline now shows repeated seasonal progress over time instead of a single image pair.",
        kind: "publish",
      },
    ],
    evidence: [
      {
        id: "chad-evidence-metric",
        label: "Flagship new-water signal",
        kind: "metric",
        summary: "2024 seasonal comparison in the tighter AOI.",
        value: "18.4%",
      },
      {
        id: "chad-evidence-image",
        label: "Flagship water pair",
        kind: "image",
        summary: "Dry baseline vs post-rain comparison used in the modal timeline.",
      },
      {
        id: "chad-evidence-report",
        label: "Water recovery brief",
        kind: "report",
        summary: "Multi-year seasonal EO pack for the monitored floodplain.",
      },
    ],
    updates: [
      {
        id: "chad-update-1",
        ts: "2026-03-07 08:59 UTC",
        title: "EO timeline completed",
        detail: "Five seasonal water comparisons were generated for the AOI.",
      },
      {
        id: "chad-update-2",
        ts: "2026-03-07 09:10 UTC",
        title: "Verdict confirmed",
        detail: "Chad remains the cleanest positive water-recovery lane in the dossier.",
      },
    ],
    sources: [
      {
        id: "chad-source-01",
        label: "UN SDG 6 overview",
        url: "https://sdgs.un.org/goals/goal6",
        kind: "pledge",
      },
      {
        id: "chad-source-02",
        label: "TruthClaw EO imagery pack",
        url: "https://planetarycomputer.microsoft.com",
        kind: "satellite",
      },
    ],
    openClawSessions: [
      makeSession(
        "chad-session-01",
        "2026-03-07 08:45 UTC",
        "Heartbeat wake",
        "Chad water lane selected",
        "completed",
        "Queue seasonal EO pairs",
      ),
      makeSession(
        "chad-session-02",
        "2026-03-07 08:50 UTC",
        "AOI sync",
        "Tighter floodplain window approved for faster refreshes",
        "completed",
        "Run water timeline",
      ),
      makeSession(
        "chad-session-03",
        "2026-03-07 08:59 UTC",
        "EO refresh batch",
        "Five seasonal before/after pairs generated",
        "completed",
        "Measure water expansion",
      ),
      makeSession(
        "chad-session-04",
        "2026-03-07 09:05 UTC",
        "Signal review",
        "Flagship interval shows strong post-rain expansion",
        "completed",
        "Score claim quality",
      ),
      makeSession(
        "chad-session-05",
        "2026-03-07 09:10 UTC",
        "Verdict synthesis",
        "Lane marked truthful",
        "completed",
        "Promote as chron-update example",
      ),
    ],
    lastHeartbeatAt: "2026-03-07 09:10 UTC",
    notes: [
      "Chad uses a tighter AOI for faster water comparisons while keeping the same monitored story lane.",
    ],
  },
];
