/**
 * TRUTHCLAW PROJECTS API
 * ======================
 * Convex queries and mutations for persisted TruthClaw projects, updates, and artifacts.
 *
 * KEY CONCEPTS:
 * - The `projects` table stores the stable globe/watchlist contract.
 * - `projectUpdates` and `artifacts` are append-only side tables joined at read time.
 * - Public functions are shared by the UI and the HTTP router used by OpenClaw.
 *
 * USAGE:
 * - The frontend reads `listProjects` and `getProjectView`.
 * - Agent-facing HTTP handlers call the write mutations in this module.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 */

import { v } from "convex/values";

import type { Doc } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import {
  artifactInputFields,
  confidenceValidator,
  projectInputFields,
  projectStatusValidator,
  projectUpdateInputFields,
} from "./contracts";

type ProjectDoc = Doc<"projects">;
type ProjectUpdateDoc = Doc<"projectUpdates">;
type ArtifactDoc = Doc<"artifacts">;

function hasValidBoundingBox(bbox: number[]): boolean {
  return bbox.length === 4;
}

function isoNow(): string {
  return new Date().toISOString();
}

function projectToView(
  project: ProjectDoc,
  updates: ProjectUpdateDoc[],
  artifacts: ArtifactDoc[],
): Omit<ProjectDoc, "_creationTime" | "_id"> & {
  evidence: Array<{
    id: string;
    label: string;
    kind: ArtifactDoc["kind"];
    summary: string;
    detail?: string;
    value?: string;
    href?: string;
  }>;
  updates: Array<{
    id: string;
    ts: string;
    title: string;
    detail: string;
  }>;
} {
  return {
    projectId: project.projectId,
    country: project.country,
    sdg: project.sdg,
    title: project.title,
    claimText: project.claimText,
    claimSourceUrl: project.claimSourceUrl,
    analysisMode: project.analysisMode,
    visibilityType: project.visibilityType,
    coordinates: project.coordinates,
    aoi: project.aoi,
    beforeWindow: project.beforeWindow,
    afterWindow: project.afterWindow,
    publishChannels: project.publishChannels,
    status: project.status,
    confidence: project.confidence,
    observations: project.observations,
    notes: project.notes,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    evidence: artifacts.map((artifact) => ({
      id: artifact.artifactId,
      label: artifact.label,
      kind: artifact.kind,
      summary: artifact.summary,
      detail: artifact.detail,
      value: artifact.value,
      href: artifact.href,
    })),
    updates: [...updates]
      .sort((left, right) => right.ts.localeCompare(left.ts))
      .map((update) => ({
        id: update._id,
        ts: update.ts,
        title: update.title,
        detail: update.detail,
      })),
  };
}

async function getProjectByProjectId(
  db: QueryCtx["db"] | MutationCtx["db"],
  projectId: string,
): Promise<ProjectDoc | null> {
  return await db
    .query("projects")
    .withIndex("by_projectId", (table) => table.eq("projectId", projectId))
    .unique();
}

async function hydrateProjectView(
  db: QueryCtx["db"] | MutationCtx["db"],
  project: ProjectDoc,
): Promise<ReturnType<typeof projectToView>> {
  const [updates, artifacts] = await Promise.all([
    db
      .query("projectUpdates")
      .withIndex("by_projectId_and_ts", (table) => table.eq("projectId", project.projectId))
      .collect(),
    db
      .query("artifacts")
      .withIndex("by_projectId_and_createdAt", (table) => table.eq("projectId", project.projectId))
      .collect(),
  ]);

  return projectToView(project, updates, artifacts);
}

export const listProjects = query({
  args: {},
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").order("desc").take(50);
    return await Promise.all(projects.map((project) => hydrateProjectView(ctx.db, project)));
  },
});

export const getProjectView = query({
  args: {
    projectId: v.string(),
  },
  handler: async (ctx, args) => {
    const project = await getProjectByProjectId(ctx.db, args.projectId);
    if (!project) {
      return null;
    }

    return await hydrateProjectView(ctx.db, project);
  },
});

export const createProject = mutation({
  args: {
    project: v.object(projectInputFields),
  },
  handler: async (ctx, args) => {
    const now = isoNow();
    if (!hasValidBoundingBox(args.project.aoi.bbox)) {
      return {
        ok: false,
        projectId: args.project.projectId,
        created: false,
        reason: "invalid_bbox",
      };
    }

    const existing = await getProjectByProjectId(ctx.db, args.project.projectId);

    if (existing) {
      await ctx.db.patch("projects", existing._id, {
        ...args.project,
        updatedAt: now,
      });

      return {
        ok: true,
        projectId: args.project.projectId,
        created: false,
      };
    }

    await ctx.db.insert("projects", {
      ...args.project,
      createdAt: now,
      updatedAt: now,
    });

    return {
      ok: true,
      projectId: args.project.projectId,
      created: true,
    };
  },
});

export const updateProjectStatus = mutation({
  args: {
    projectId: v.string(),
    status: projectStatusValidator,
    confidence: v.optional(confidenceValidator),
  },
  handler: async (ctx, args) => {
    const project = await getProjectByProjectId(ctx.db, args.projectId);
    if (!project) {
      return {
        ok: false,
        reason: "project_not_found",
      };
    }

    await ctx.db.patch("projects", project._id, {
      status: args.status,
      confidence: args.confidence ?? project.confidence,
      updatedAt: isoNow(),
    });

    return {
      ok: true,
      projectId: args.projectId,
    };
  },
});

export const appendProjectUpdate = mutation({
  args: {
    projectId: v.string(),
    update: v.object(projectUpdateInputFields),
  },
  handler: async (ctx, args) => {
    const project = await getProjectByProjectId(ctx.db, args.projectId);
    if (!project) {
      return {
        ok: false,
        reason: "project_not_found",
      };
    }

    const ts = args.update.ts || isoNow();
    const updateId = await ctx.db.insert("projectUpdates", {
      projectId: args.projectId,
      ts,
      title: args.update.title,
      detail: args.update.detail,
      source: args.update.source,
    });

    await ctx.db.patch("projects", project._id, {
      updatedAt: ts,
    });

    return {
      ok: true,
      projectId: args.projectId,
      updateId,
    };
  },
});

export const registerArtifact = mutation({
  args: {
    projectId: v.string(),
    artifact: v.object(artifactInputFields),
  },
  handler: async (ctx, args) => {
    const project = await getProjectByProjectId(ctx.db, args.projectId);
    if (!project) {
      return {
        ok: false,
        reason: "project_not_found",
      };
    }

    const createdAt = isoNow();
    await ctx.db.insert("artifacts", {
      projectId: args.projectId,
      artifactId: args.artifact.artifactId,
      label: args.artifact.label,
      kind: args.artifact.kind,
      summary: args.artifact.summary,
      detail: args.artifact.detail,
      value: args.artifact.value,
      href: args.artifact.href,
      localPath: args.artifact.localPath,
      mimeType: args.artifact.mimeType,
      createdAt,
    });

    await ctx.db.patch("projects", project._id, {
      updatedAt: createdAt,
    });

    return {
      ok: true,
      projectId: args.projectId,
      artifactId: args.artifact.artifactId,
    };
  },
});
