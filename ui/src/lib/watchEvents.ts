/**
 * WATCH EVENT HELPERS
 * ===================
 * Shared helpers for merging seeded TruthClaw watch events with Convex-backed records.
 *
 * KEY CONCEPTS:
 * - Seed data keeps the demo rich before the backend is populated.
 * - Convex-backed records should override seed records when project ids match.
 * - Newly created backend projects are appended without losing the seeded baseline.
 *
 * USAGE:
 * - `App.tsx` merges `watchlistSeed` with `listProjects()` query results.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 */

import type { BoundingBoxAoi, WatchEvent } from "../types/watchlist";

export type PersistedWatchEvent = Omit<WatchEvent, "aoi"> & {
  aoi: Omit<BoundingBoxAoi, "bbox"> & {
    bbox: number[];
  };
};

function normalizePersistedEvent(event: PersistedWatchEvent): WatchEvent {
  const [west = 0, south = 0, east = 0, north = 0] = event.aoi.bbox;

  return {
    ...event,
    aoi: {
      ...event.aoi,
      bbox: [west, south, east, north],
    },
  };
}

export function mergeWatchEvents(
  seedEvents: WatchEvent[],
  persistedEvents: PersistedWatchEvent[],
): WatchEvent[] {
  const normalizedPersistedEvents = persistedEvents.map(normalizePersistedEvent);
  const merged = new Map(seedEvents.map((event) => [event.projectId, event] as const));

  for (const event of normalizedPersistedEvents) {
    merged.set(event.projectId, event);
  }

  return [
    ...seedEvents
      .map((event) => merged.get(event.projectId))
      .filter((event): event is WatchEvent => Boolean(event)),
    ...normalizedPersistedEvents.filter(
      (event) => !seedEvents.some((seed) => seed.projectId === event.projectId),
    ),
  ];
}

export function persistedProjectIds(events: PersistedWatchEvent[]): Set<string> {
  return new Set(events.map((event) => event.projectId));
}
