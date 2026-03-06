import type { WatchEvent } from "../types/watchlist";

export const watchlistSeed: WatchEvent[] = [
  {
    projectId: "brazil-amazon-deforestation-q2",
    country: "Brazil",
    sdg: "SDG13",
    title: "Did Amazon deforestation actually fall?",
    claimText:
      "Brazilian forest-protection efforts are reducing deforestation in monitored Amazon regions.",
    claimSourceUrl: "https://unfccc.int/NDCREG",
    analysisMode: "vegetation_change",
    visibilityType: "forest",
    coordinates: { lat: -3.2, lng: -60.1 },
    aoi: {
      type: "bbox",
      bbox: [-60.4, -3.5, -59.8, -2.9],
      label: "Sample monitored AOI in the Brazilian Amazon",
    },
    beforeWindow: { start: "2025-01-01", end: "2025-03-31" },
    afterWindow: { start: "2025-04-01", end: "2025-06-30" },
    publishChannels: ["dashboard", "telegram", "x", "video"],
    status: "watching",
    confidence: "medium",
    observations: [
      {
        id: "brazil-canopy-signal",
        title: "Canopy change signal",
        summary: "The seeded comparison shows mixed vegetation pressure inside the watch zone.",
        items: [
          "Before and after windows are aligned to one AOI so the comparison stays deterministic.",
          "The current summary suggests some cleared patches remain visible despite public improvement claims.",
          "TruthClaw should keep this event in watch mode until a full live EO run replaces the seed output.",
        ],
      },
      {
        id: "brazil-proof-stance",
        title: "Evidence stance",
        summary: "The UI frames the result as visible land-change evidence, not a policy verdict.",
        items: [
          "This seeded card is suitable for demo storytelling but not for declaring national success or failure.",
          "Analysts should pair the visible-change story with the latest official claim before publishing.",
        ],
      },
    ],
    evidence: [
      {
        id: "brazil-evidence-report",
        label: "TruthClaw evidence brief",
        kind: "report",
        summary: "Seeded EO brief for the monitored Amazon AOI.",
        detail: "Includes deterministic comparison windows and narrative notes for the judge demo.",
      },
      {
        id: "brazil-vegetation-delta",
        label: "Vegetation delta score",
        kind: "metric",
        summary: "Estimated vegetation trend across the AOI.",
        value: "-2.4% canopy cover",
        detail: "Placeholder metric derived from the demo storyline, ready to be replaced by EO output.",
      },
      {
        id: "brazil-baseline-window",
        label: "Baseline imagery window",
        kind: "image",
        summary: "Q1 2025 baseline imagery period for the AOI.",
        detail: "Selected because it matches the seeded Earth Watch example contract.",
      },
    ],
    updates: [
      {
        id: "brazil-update-1",
        ts: "2026-03-06 09:00 UTC",
        title: "Promise ingested",
        detail: "TruthClaw locked the public forest-protection claim into the watchlist.",
      },
      {
        id: "brazil-update-2",
        ts: "2026-03-06 09:12 UTC",
        title: "EO comparison staged",
        detail: "Before and after vegetation windows were attached to the monitored AOI.",
      },
      {
        id: "brazil-update-3",
        ts: "2026-03-06 09:28 UTC",
        title: "Evidence brief drafted",
        detail: "The seeded evidence summary now highlights visible canopy pressure and review notes.",
      },
    ],
    notes: [
      "This is a seeded MVP project for a deterministic demo run.",
      "In production, AOI and windows should come from a tracked project registry.",
    ],
  },
  {
    projectId: "malaysia-restoration-watch",
    country: "Malaysia",
    sdg: "SDG15",
    title: "Is forest restoration actually holding up in Sabah?",
    claimText:
      "Protected forest and restoration activity in monitored Sabah regions is stabilizing land-use change.",
    claimSourceUrl: "https://sdgs.un.org/goals",
    analysisMode: "vegetation_change",
    visibilityType: "land_use",
    coordinates: { lat: 5.5, lng: 117.1 },
    aoi: {
      type: "bbox",
      bbox: [116.8, 5.2, 117.4, 5.8],
      label: "Seeded restoration watch zone in Sabah, Malaysia",
    },
    beforeWindow: { start: "2024-09-01", end: "2024-11-30" },
    afterWindow: { start: "2025-03-01", end: "2025-05-31" },
    publishChannels: ["dashboard", "telegram"],
    status: "verified",
    confidence: "high",
    observations: [
      {
        id: "malaysia-restoration-pattern",
        title: "Restoration pattern",
        summary: "The seed storyline indicates greener continuity than the prior baseline period.",
        items: [
          "Vegetation continuity appears stronger on the northern edge of the monitored zone.",
          "No large fresh clearing signatures are highlighted in the seeded summary.",
          "This is the clearest positive example in the first TruthClaw watchlist.",
        ],
      },
    ],
    evidence: [
      {
        id: "malaysia-health-score",
        label: "Restoration confidence",
        kind: "metric",
        summary: "Seeded confidence for visible land-cover stability.",
        value: "84 / 100",
      },
      {
        id: "malaysia-image-window",
        label: "After window imagery",
        kind: "image",
        summary: "Spring 2025 imagery window used in the seeded comparison.",
      },
      {
        id: "malaysia-brief",
        label: "Monitoring brief",
        kind: "report",
        summary: "Short report prepared for recurring NGO watchlist updates.",
      },
    ],
    updates: [
      {
        id: "malaysia-update-1",
        ts: "2026-03-05 16:30 UTC",
        title: "Watchlist entry confirmed",
        detail: "Sabah restoration lane added as a positive benchmark event.",
      },
      {
        id: "malaysia-update-2",
        ts: "2026-03-05 17:05 UTC",
        title: "Confidence raised",
        detail: "Seeded evidence package marked the project as verified for demo purposes.",
      },
    ],
    notes: [
      "Use this event as the clearest example of a favorable evidence signal.",
    ],
  },
  {
    projectId: "saudi-line-progress",
    country: "Saudi Arabia",
    sdg: "SDG9",
    title: "Is The Line actually progressing?",
    claimText:
      "Public milestone updates suggest visible construction progress continues around The Line corridor.",
    claimSourceUrl: "https://www.neom.com/en-us",
    analysisMode: "construction_change",
    visibilityType: "construction",
    coordinates: { lat: 28.1, lng: 35.2 },
    aoi: {
      type: "bbox",
      bbox: [34.9, 27.8, 35.5, 28.4],
      label: "Seeded infrastructure watch corridor near The Line",
    },
    beforeWindow: { start: "2024-10-01", end: "2024-12-31" },
    afterWindow: { start: "2025-05-01", end: "2025-06-30" },
    publishChannels: ["dashboard", "x", "video"],
    status: "needs_review",
    confidence: "medium",
    observations: [
      {
        id: "saudi-construction-scan",
        title: "Construction delta",
        summary: "The seeded comparison highlights visible corridor activity but not enough to overstate pace.",
        items: [
          "Linear disturbance signatures remain visible in the AOI.",
          "TruthClaw should keep this project in review because milestone language may outrun what imagery can support.",
          "This event is best used as the wow-factor backup lane in the demo.",
        ],
      },
    ],
    evidence: [
      {
        id: "saudi-progress-score",
        label: "Construction progress estimate",
        kind: "metric",
        summary: "Seeded estimate for visible footprint expansion.",
        value: "+11% visible site activity",
      },
      {
        id: "saudi-report",
        label: "Infrastructure review note",
        kind: "report",
        summary: "TruthClaw flagged the claim for analyst review before public publication.",
      },
    ],
    updates: [
      {
        id: "saudi-update-1",
        ts: "2026-03-06 08:40 UTC",
        title: "Milestone claim captured",
        detail: "Infrastructure lane queued after a public construction-progress update.",
      },
      {
        id: "saudi-update-2",
        ts: "2026-03-06 08:58 UTC",
        title: "Analyst review requested",
        detail: "TruthClaw marked the seeded result as review-needed rather than verified.",
      },
    ],
    notes: [
      "This event demonstrates the backup infrastructure storyline from the hackathon plan.",
    ],
  },
  {
    projectId: "chad-water-recovery",
    country: "Chad",
    sdg: "SDG6",
    title: "Has reservoir recovery actually happened?",
    claimText:
      "Seasonal recovery efforts and rainfall gains should be visible in the monitored water extent.",
    claimSourceUrl: "https://sdgs.un.org/goals/goal6",
    analysisMode: "water_change",
    visibilityType: "water",
    coordinates: { lat: 12.05, lng: 15.1 },
    aoi: {
      type: "bbox",
      bbox: [14.8, 11.8, 15.4, 12.3],
      label: "Seeded water-change AOI in Chad",
    },
    beforeWindow: { start: "2024-05-01", end: "2024-06-30" },
    afterWindow: { start: "2024-10-15", end: "2024-11-15" },
    publishChannels: ["dashboard", "telegram"],
    status: "watching",
    confidence: "high",
    observations: [
      {
        id: "chad-water-extent",
        title: "Water extent change",
        summary: "The seeded storyline reflects an obviously visible water recovery lane.",
        items: [
          "The AOI uses the same bbox as the recent Earth Watch water-change test run.",
          "This event is visually simple and useful for showing modality beyond forests and infrastructure.",
        ],
      },
    ],
    evidence: [
      {
        id: "chad-water-score",
        label: "Water surface delta",
        kind: "metric",
        summary: "Seeded change estimate across the AOI.",
        value: "+18% visible water extent",
      },
      {
        id: "chad-earth-watch-link",
        label: "Earth Watch dry-run reference",
        kind: "report",
        summary: "Matches the recent `water_change` AOI used for local testing.",
      },
    ],
    updates: [
      {
        id: "chad-update-1",
        ts: "2026-03-06 19:54 UTC",
        title: "Water AOI processed",
        detail: "TruthClaw mirrored the latest Earth Watch test AOI into the seeded watchlist.",
      },
    ],
    notes: [
      "Good third story for showing that TruthClaw can monitor visible water changes too.",
    ],
  },
];
