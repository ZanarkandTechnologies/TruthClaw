/**
 * TRUTHCLAW CONVEX CONTRACTS
 * ==========================
 * Shared validators for persisted TruthClaw project, update, and artifact records.
 *
 * KEY CONCEPTS:
 * - Convex is the system of record for tracked project metadata.
 * - Timeline updates and evidence artifacts are stored separately and joined for the UI.
 * - Agent-facing HTTP routes reuse the same field-level contract as native Convex functions.
 *
 * USAGE:
 * - Import table field maps into `schema.ts`.
 * - Import argument validators into public queries, mutations, and actions.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 */

import { v } from "convex/values";

export const sdgCodeValidator = v.union(
  v.literal("SDG13"),
  v.literal("SDG15"),
  v.literal("SDG9"),
  v.literal("SDG6"),
);

export const visibilityTypeValidator = v.union(
  v.literal("forest"),
  v.literal("water"),
  v.literal("construction"),
  v.literal("land_use"),
);

export const analysisModeValidator = v.union(
  v.literal("vegetation_change"),
  v.literal("water_change"),
  v.literal("construction_change"),
);

export const publishChannelValidator = v.union(
  v.literal("dashboard"),
  v.literal("telegram"),
  v.literal("x"),
  v.literal("video"),
);

export const projectStatusValidator = v.union(
  v.literal("watching"),
  v.literal("needs_review"),
  v.literal("verified"),
);

export const confidenceValidator = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
);

export const evidenceKindValidator = v.union(
  v.literal("image"),
  v.literal("metric"),
  v.literal("report"),
);

export const coordinatesValidator = v.object({
  lat: v.number(),
  lng: v.number(),
});

export const boundingBoxValidator = v.object({
  type: v.literal("bbox"),
  bbox: v.array(v.number()),
  label: v.string(),
});

export const comparisonWindowValidator = v.object({
  start: v.string(),
  end: v.string(),
});

export const observationGroupValidator = v.object({
  id: v.string(),
  title: v.string(),
  summary: v.string(),
  items: v.array(v.string()),
});

export const projectFields = {
  projectId: v.string(),
  country: v.string(),
  sdg: sdgCodeValidator,
  title: v.string(),
  claimText: v.string(),
  claimSourceUrl: v.optional(v.string()),
  analysisMode: analysisModeValidator,
  visibilityType: visibilityTypeValidator,
  coordinates: coordinatesValidator,
  aoi: boundingBoxValidator,
  beforeWindow: comparisonWindowValidator,
  afterWindow: comparisonWindowValidator,
  publishChannels: v.array(publishChannelValidator),
  status: projectStatusValidator,
  confidence: confidenceValidator,
  observations: v.array(observationGroupValidator),
  notes: v.array(v.string()),
  createdAt: v.string(),
  updatedAt: v.string(),
};

export const projectInputFields = {
  projectId: projectFields.projectId,
  country: projectFields.country,
  sdg: projectFields.sdg,
  title: projectFields.title,
  claimText: projectFields.claimText,
  claimSourceUrl: projectFields.claimSourceUrl,
  analysisMode: projectFields.analysisMode,
  visibilityType: projectFields.visibilityType,
  coordinates: projectFields.coordinates,
  aoi: projectFields.aoi,
  beforeWindow: projectFields.beforeWindow,
  afterWindow: projectFields.afterWindow,
  publishChannels: projectFields.publishChannels,
  status: projectFields.status,
  confidence: projectFields.confidence,
  observations: projectFields.observations,
  notes: projectFields.notes,
};

export const projectUpdateFields = {
  projectId: v.string(),
  ts: v.string(),
  title: v.string(),
  detail: v.string(),
  source: v.optional(v.string()),
};

export const projectUpdateInputFields = {
  ts: v.optional(projectUpdateFields.ts),
  title: projectUpdateFields.title,
  detail: projectUpdateFields.detail,
  source: projectUpdateFields.source,
};

export const artifactFields = {
  projectId: v.string(),
  artifactId: v.string(),
  label: v.string(),
  kind: evidenceKindValidator,
  summary: v.string(),
  detail: v.optional(v.string()),
  value: v.optional(v.string()),
  href: v.optional(v.string()),
  localPath: v.optional(v.string()),
  mimeType: v.optional(v.string()),
  createdAt: v.string(),
};

export const artifactInputFields = {
  artifactId: artifactFields.artifactId,
  label: artifactFields.label,
  kind: artifactFields.kind,
  summary: artifactFields.summary,
  detail: artifactFields.detail,
  value: artifactFields.value,
  href: artifactFields.href,
  localPath: artifactFields.localPath,
  mimeType: artifactFields.mimeType,
};
