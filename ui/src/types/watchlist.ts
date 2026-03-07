/**
 * WATCHLIST TYPES
 * ===============
 * Shared UI contracts for TruthClaw's seeded evidence globe.
 *
 * KEY CONCEPTS:
 * - A watch event represents one claim and one visible area of interest.
 * - Observations stay evidence-first and avoid policy overclaiming.
 * - The seed contract mirrors Earth Watch inputs while adding UI display fields.
 *
 * USAGE:
 * - `watchlistSeed` provides demo-ready events for the globe and modal.
 * - `EvidenceGlobe` consumes coordinates and status fields for pin rendering.
 * - `EventEvidenceModal` consumes observations, evidence, and updates.
 *
 * MEMORY REFERENCES:
 * - MEM-0141
 */

export type SdgCode = "SDG13" | "SDG15" | "SDG9" | "SDG6";

export type VisibilityType = "forest" | "water" | "construction" | "land_use";

export type AnalysisMode = "vegetation_change" | "water_change" | "construction_change";

export type PublishChannel = "dashboard" | "telegram" | "x" | "video";

export type WatchStatus = "watching" | "needs_review" | "verified";

export type EvidenceKind = "image" | "metric" | "report";

export type TruthclawVerdict = "truthful" | "partly_truthful" | "misleading" | "unverified";

export type MetricTone = "positive" | "warning" | "neutral";

export type TimelineMomentKind = "claim" | "imagery" | "verdict" | "publish" | "heartbeat";

export type SourceKind = "pledge" | "official_claim" | "analysis" | "satellite";

export type SessionStatus = "completed" | "running" | "queued" | "review_needed";

export interface BoundingBoxAoi {
  type: "bbox";
  bbox: [west: number, south: number, east: number, north: number];
  label: string;
}

export interface ComparisonWindow {
  start: string;
  end: string;
}

export interface WatchCoordinates {
  lat: number;
  lng: number;
}

export interface WatchObservationGroup {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

export interface WatchEvidenceItem {
  id: string;
  label: string;
  kind: EvidenceKind;
  summary: string;
  detail?: string;
  value?: string;
  href?: string;
}

export interface WatchUpdate {
  id: string;
  ts: string;
  title: string;
  detail: string;
}

export interface WatchPledge {
  title: string;
  summary: string;
  targetYear?: string;
}

export interface WatchVerdict {
  verdict: TruthclawVerdict;
  title: string;
  summary: string;
  rationale: string;
  confidenceNote?: string;
  limitations?: string[];
}

export interface WatchMetricChip {
  id: string;
  label: string;
  value: string;
  detail?: string;
  tone: MetricTone;
}

export interface WatchFactCheckCard {
  id: string;
  title: string;
  claim: string;
  verdict: TruthclawVerdict;
  evidenceSummary: string;
  implication?: string;
}

export interface WatchTimelineMoment {
  id: string;
  ts: string;
  title: string;
  detail: string;
  kind: TimelineMomentKind;
}

export interface WatchImageComparison {
  id: string;
  label: string;
  beforeDate: string;
  afterDate: string;
  beforeImage: string;
  afterImage: string;
  diffImage?: string;
  reportImage?: string;
  caption: string;
  finding: string;
  metricLabel?: string;
  metricValue?: string;
}

export interface WatchSourceLink {
  id: string;
  label: string;
  url: string;
  kind: SourceKind;
  note?: string;
}

export interface OpenClawSessionEntry {
  id: string;
  ts: string;
  action: string;
  result: string;
  status: SessionStatus;
  nextAction?: string;
}

export interface WatchEvent {
  projectId: string;
  country: string;
  sdg: SdgCode;
  title: string;
  claimText: string;
  claimSourceUrl?: string;
  analysisMode: AnalysisMode;
  visibilityType: VisibilityType;
  coordinates: WatchCoordinates;
  aoi: BoundingBoxAoi;
  beforeWindow: ComparisonWindow;
  afterWindow: ComparisonWindow;
  publishChannels: PublishChannel[];
  status: WatchStatus;
  confidence: "low" | "medium" | "high";
  observations: WatchObservationGroup[];
  evidence: WatchEvidenceItem[];
  updates: WatchUpdate[];
  pledge?: WatchPledge;
  officialClaim?: string;
  truthclawVerdict?: WatchVerdict;
  heroNarrative?: string[];
  keyMetrics?: WatchMetricChip[];
  factCheckCards?: WatchFactCheckCard[];
  timelineMoments?: WatchTimelineMoment[];
  imageComparisons?: WatchImageComparison[];
  sources?: WatchSourceLink[];
  openClawSessions?: OpenClawSessionEntry[];
  lastHeartbeatAt?: string;
  notes: string[];
}
