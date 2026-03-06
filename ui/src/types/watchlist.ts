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
  notes: string[];
}
