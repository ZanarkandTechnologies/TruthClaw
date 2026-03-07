/**
 * TRUTHCLAW HTTP ROUTER
 * =====================
 * Agent-facing HTTP ingress for creating projects, appending updates, and registering artifacts.
 *
 * KEY CONCEPTS:
 * - OpenClaw talks to TruthClaw through stable HTTP routes.
 * - Each route forwards into typed Convex functions instead of owning domain logic.
 * - Payload parsing stays explicit so agent errors are returned as compact JSON.
 *
 * USAGE:
 * - POST JSON payloads to `/api/projects/*` and `/api/artifacts/register`.
 * - GET `/api/projects/list` or `/api/projects/get?projectId=...` for read paths.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 * - MEM-0145
 */

import { httpRouter } from "convex/server";

import { api, internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();

type JsonRecord = Record<string, unknown>;
type SdgCode = "SDG13" | "SDG15" | "SDG9" | "SDG6";
type AnalysisMode = "vegetation_change" | "water_change" | "construction_change";
type VisibilityType = "forest" | "water" | "construction" | "land_use";
type PublishChannel = "dashboard" | "telegram" | "x" | "video";
type ProjectStatus = "watching" | "needs_review" | "verified";
type Confidence = "low" | "medium" | "high";
type ArtifactKind = "image" | "metric" | "report";

const validSdgs = ["SDG13", "SDG15", "SDG9", "SDG6"] as const;
const validModes = ["vegetation_change", "water_change", "construction_change"] as const;
const validVisibilityTypes = ["forest", "water", "construction", "land_use"] as const;
const validChannels = ["dashboard", "telegram", "x", "video"] as const;
const validStatuses = ["watching", "needs_review", "verified"] as const;
const validConfidenceValues = ["low", "medium", "high"] as const;
const validArtifactKinds = ["image", "metric", "report"] as const;

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "content-type": "application/json",
    },
  });
}

function badRequest(message: string): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
    },
    400,
  );
}

function unauthorized(message: string): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
    },
    401,
  );
}

function serviceUnavailable(message: string): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
    },
    503,
  );
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function getOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function getStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    return null;
  }

  return value;
}

function getNumberArray(value: unknown): number[] | null {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "number")) {
    return null;
  }

  return value;
}

function isLiteral<T extends string>(value: string, allowed: readonly T[]): value is T {
  return allowed.includes(value as T);
}

function requireWriteKey(req: Request): Response | null {
  const configuredKey = process.env.TRUTHCLAW_API_KEY ?? null;
  if (!configuredKey) {
    return serviceUnavailable("TRUTHCLAW_API_KEY is not configured.");
  }

  const providedKey = req.headers.get("x-truthclaw-key");
  if (!providedKey || providedKey !== configuredKey) {
    return unauthorized("Missing or invalid x-truthclaw-key header.");
  }

  return null;
}

async function safeReadJson(req: Request): Promise<
  | {
      ok: true;
      body: unknown;
    }
  | {
      ok: false;
      response: Response;
    }
> {
  try {
    return {
      ok: true,
      body: await req.json(),
    };
  } catch {
    return {
      ok: false,
      response: badRequest("Invalid JSON body."),
    };
  }
}

function parseCoordinates(value: unknown): { lat: number; lng: number } | null {
  if (!isRecord(value) || typeof value.lat !== "number" || typeof value.lng !== "number") {
    return null;
  }

  return {
    lat: value.lat,
    lng: value.lng,
  };
}

function parseAoi(value: unknown): { type: "bbox"; bbox: number[]; label: string } | null {
  if (!isRecord(value)) {
    return null;
  }

  const bbox = getNumberArray(value.bbox);
  const label = getString(value.label);
  if (value.type !== "bbox" || !bbox || bbox.length !== 4 || !label) {
    return null;
  }

  return {
    type: "bbox",
    bbox,
    label,
  };
}

function parseWindow(value: unknown): { start: string; end: string } | null {
  if (!isRecord(value)) {
    return null;
  }

  const start = getString(value.start);
  const end = getString(value.end);
  if (!start || !end) {
    return null;
  }

  return { start, end };
}

function parseObservations(value: unknown): Array<{
  id: string;
  title: string;
  summary: string;
  items: string[];
}> | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const parsed = value.map((item) => {
    if (!isRecord(item)) {
      return null;
    }

    const id = getString(item.id);
    const title = getString(item.title);
    const summary = getString(item.summary);
    const items = getStringArray(item.items);
    if (!id || !title || !summary || !items) {
      return null;
    }

    return {
      id,
      title,
      summary,
      items,
    };
  });

  return parsed.every((item) => item !== null) ? parsed : null;
}

function parseProjectInput(body: unknown):
  | {
      project: {
        projectId: string;
        country: string;
        sdg: SdgCode;
        title: string;
        claimText: string;
        claimSourceUrl?: string;
        analysisMode: AnalysisMode;
        visibilityType: VisibilityType;
        coordinates: { lat: number; lng: number };
        aoi: { type: "bbox"; bbox: number[]; label: string };
        beforeWindow: { start: string; end: string };
        afterWindow: { start: string; end: string };
        publishChannels: PublishChannel[];
        status: ProjectStatus;
        confidence: Confidence;
        observations: Array<{
          id: string;
          title: string;
          summary: string;
          items: string[];
        }>;
        notes: string[];
      };
    }
  | null {
  if (!isRecord(body) || !isRecord(body.project)) {
    return null;
  }

  const project = body.project;
  const projectId = getString(project.projectId);
  const country = getString(project.country);
  const sdg = getString(project.sdg);
  const title = getString(project.title);
  const claimText = getString(project.claimText);
  const claimSourceUrl = getOptionalString(project.claimSourceUrl);
  const analysisMode = getString(project.analysisMode);
  const visibilityType = getString(project.visibilityType);
  const coordinates = parseCoordinates(project.coordinates);
  const aoi = parseAoi(project.aoi);
  const beforeWindow = parseWindow(project.beforeWindow);
  const afterWindow = parseWindow(project.afterWindow);
  const publishChannels = getStringArray(project.publishChannels);
  const status = getString(project.status);
  const confidence = getString(project.confidence);
  const observations = parseObservations(project.observations);
  const notes = getStringArray(project.notes);

  if (
    !projectId ||
    !country ||
    !sdg ||
    !isLiteral(sdg, validSdgs) ||
    !title ||
    !claimText ||
    !analysisMode ||
    !isLiteral(analysisMode, validModes) ||
    !visibilityType ||
    !isLiteral(visibilityType, validVisibilityTypes) ||
    !coordinates ||
    !aoi ||
    !beforeWindow ||
    !afterWindow ||
    !publishChannels ||
    !publishChannels.every((channel) => isLiteral(channel, validChannels)) ||
    !status ||
    !isLiteral(status, validStatuses) ||
    !confidence ||
    !isLiteral(confidence, validConfidenceValues) ||
    !observations ||
    !notes
  ) {
    return null;
  }

  return {
    project: {
      projectId,
      country,
      sdg,
      title,
      claimText,
      ...(claimSourceUrl ? { claimSourceUrl } : {}),
      analysisMode,
      visibilityType,
      coordinates,
      aoi,
      beforeWindow,
      afterWindow,
      publishChannels,
      status,
      confidence,
      observations,
      notes,
    },
  };
}

function parseUpdatePayload(body: unknown):
  | {
      projectId: string;
      status?: ProjectStatus;
      confidence?: Confidence;
      update?: {
        ts?: string;
        title: string;
        detail: string;
        source?: string;
      };
    }
  | null {
  if (!isRecord(body)) {
    return null;
  }

  const projectId = getString(body.projectId);
  if (!projectId) {
    return null;
  }

  if ("update" in body) {
    if (!isRecord(body.update)) {
      return null;
    }

    const title = getString(body.update.title);
    const detail = getString(body.update.detail);
    if (!title || !detail) {
      return null;
    }

    return {
      projectId,
      update: {
        ts: getOptionalString(body.update.ts),
        title,
        detail,
        source: getOptionalString(body.update.source),
      },
    };
  }

  const status = getString(body.status);
  const confidenceValue = getOptionalString(body.confidence);
  if (!status || !isLiteral(status, validStatuses)) {
    return null;
  }
  if (confidenceValue && !isLiteral(confidenceValue, validConfidenceValues)) {
    return null;
  }
  const confidence: Confidence | undefined =
    confidenceValue && isLiteral(confidenceValue, validConfidenceValues)
      ? confidenceValue
      : undefined;

  return {
    projectId,
    status,
    confidence,
  };
}

function parseArtifactPayload(body: unknown):
  | {
      projectId: string;
      artifact: {
        artifactId: string;
        label: string;
        kind: ArtifactKind;
        summary: string;
        detail?: string;
        value?: string;
        href?: string;
        localPath?: string;
        mimeType?: string;
      };
    }
  | null {
  if (!isRecord(body) || !isRecord(body.artifact)) {
    return null;
  }

  const projectId = getString(body.projectId);
  const artifactId = getString(body.artifact.artifactId);
  const label = getString(body.artifact.label);
  const kind = getString(body.artifact.kind);
  const summary = getString(body.artifact.summary);
  if (!projectId || !artifactId || !label || !kind || !isLiteral(kind, validArtifactKinds) || !summary) {
    return null;
  }

  return {
    projectId,
    artifact: {
      artifactId,
      label,
      kind,
      summary,
      detail: getOptionalString(body.artifact.detail),
      value: getOptionalString(body.artifact.value),
      href: getOptionalString(body.artifact.href),
      localPath: getOptionalString(body.artifact.localPath),
      mimeType: getOptionalString(body.artifact.mimeType),
    },
  };
}

http.route({
  path: "/api/projects/list",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const projects = await ctx.runQuery(api.projects.listProjects, {});
    return jsonResponse({ ok: true, projects });
  }),
});

http.route({
  path: "/api/projects/get",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const projectId = req.url ? new URL(req.url).searchParams.get("projectId") : null;
    if (!projectId) {
      return badRequest("Missing projectId query parameter.");
    }

    const project = await ctx.runQuery(api.projects.getProjectView, {
      projectId,
    });
    return jsonResponse({
      ok: Boolean(project),
      project,
    });
  }),
});

http.route({
  path: "/api/projects/create",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const authFailure = requireWriteKey(req);
    if (authFailure) {
      return authFailure;
    }

    const parsed = await safeReadJson(req);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parseProjectInput(parsed.body);
    if (!payload) {
      return badRequest("Invalid project payload.");
    }

    const result = await ctx.runMutation(api.projects.createProject, payload);
    return jsonResponse(result);
  }),
});

http.route({
  path: "/api/projects/update-status",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const authFailure = requireWriteKey(req);
    if (authFailure) {
      return authFailure;
    }

    const parsed = await safeReadJson(req);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parseUpdatePayload(parsed.body);
    if (!payload || !payload.status) {
      return badRequest("Invalid status payload.");
    }

    const result = await ctx.runMutation(api.projects.updateProjectStatus, {
      projectId: payload.projectId,
      status: payload.status,
      confidence: payload.confidence,
    });
    return jsonResponse(result, result.ok ? 200 : 404);
  }),
});

http.route({
  path: "/api/projects/append-update",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const authFailure = requireWriteKey(req);
    if (authFailure) {
      return authFailure;
    }

    const parsed = await safeReadJson(req);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parseUpdatePayload(parsed.body);
    if (!payload || !payload.update) {
      return badRequest("Invalid update payload.");
    }

    const result = await ctx.runMutation(api.projects.appendProjectUpdate, {
      projectId: payload.projectId,
      update: {
        ts: payload.update.ts,
        title: payload.update.title,
        detail: payload.update.detail,
        source: payload.update.source,
      },
    });
    return jsonResponse(result, result.ok ? 200 : 404);
  }),
});

http.route({
  path: "/api/artifacts/register",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const authFailure = requireWriteKey(req);
    if (authFailure) {
      return authFailure;
    }

    const parsed = await safeReadJson(req);
    if (!parsed.ok) {
      return parsed.response;
    }

    const payload = parseArtifactPayload(parsed.body);
    if (!payload) {
      return badRequest("Invalid artifact payload.");
    }

    const result = await ctx.runMutation(api.projects.registerArtifact, payload);
    return jsonResponse(result, result.ok ? 200 : 404);
  }),
});

http.route({
  path: "/api/projects/publish-telegram",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const authFailure = requireWriteKey(req);
    if (authFailure) {
      return authFailure;
    }

    const parsed = await safeReadJson(req);
    if (!parsed.ok) {
      return parsed.response;
    }

    const body = parsed.body;
    if (!isRecord(body)) {
      return badRequest("Invalid Telegram publish payload.");
    }

    const projectId = getString(body.projectId);
    if (!projectId) {
      return badRequest("Missing projectId.");
    }

    const result = await ctx.runAction(internal.telegram.publishProjectToTelegram, {
      projectId,
      chatId: getOptionalString(body.chatId),
    });
    return jsonResponse(result, result.ok ? 200 : 400);
  }),
});

export default http;
