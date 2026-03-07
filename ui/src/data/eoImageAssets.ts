/**
 * EO IMAGE ASSETS
 * ===============
 * Stable public URL map for hackathon-ready EO before/after imagery.
 *
 * KEY CONCEPTS:
 * - Assets are copied into `ui/public/eo/` so the demo builds on clean clones.
 * - The modal consumes deterministic before/after URLs for seeded visual timelines.
 * - This keeps the dossier frontend-only without widening dev-server file access.
 *
 * USAGE:
 * - Import `eoImageAssets` from `watchlistSeed.ts`.
 * - Select before/after pairs for each timeline comparison.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 * - MEM-0146
 */

export interface EoImagePair {
  before: string;
  after: string;
}

function pair(project: string, folder: string): EoImagePair {
  return {
    before: `/eo/${project}/${folder}/before_rgb.png`,
    after: `/eo/${project}/${folder}/after_rgb.png`,
  };
}

export const eoImageAssets = {
  brazil: {
    set00: pair("brazil-amazon-deforestation-q2", "set-00-2024q1-vs-2025q1-tight"),
    set01: pair("brazil-amazon-deforestation-q2", "set-01-2020q1-vs-2021q1-tight"),
    set02: pair("brazil-amazon-deforestation-q2", "set-02-2021q1-vs-2022q1-tight"),
    set03: pair("brazil-amazon-deforestation-q2", "set-03-2022q1-vs-2023q1-tight"),
    set04: pair("brazil-amazon-deforestation-q2", "set-04-2023q1-vs-2024q1-tight"),
  },
  chad: {
    set00: pair("chad-water-recovery", "set-00-2024pre-vs-post-rain-tight"),
    set01: pair("chad-water-recovery", "set-01-2021pre-vs-post-rain-tight"),
    set02: pair("chad-water-recovery", "set-02-2022pre-vs-post-rain-tight"),
    set03: pair("chad-water-recovery", "set-03-2023pre-vs-post-rain-tight"),
    set04: pair("chad-water-recovery", "set-04-2025pre-vs-post-rain-tight"),
  },
  malaysia: {
    pilot: pair("malaysia-restoration-watch", "pilot-2024q1-vs-2025q1"),
    set01: pair("malaysia-restoration-watch", "set-01-2021q1-vs-2022q1"),
    set02: pair("malaysia-restoration-watch", "set-02-2022q1-vs-2023q1"),
    set03: pair("malaysia-restoration-watch", "set-03-2023q1-vs-2024q1"),
    set04: pair("malaysia-restoration-watch", "set-04-2024q1-vs-2025q1"),
  },
  saudi: {
    pilot: pair("saudi-line-progress", "pilot-2024q1-vs-2025q1"),
    set01: pair("saudi-line-progress", "set-01-2021q1-vs-2022q1"),
    set02: pair("saudi-line-progress", "set-02-2022q1-vs-2023q1"),
    set03: pair("saudi-line-progress", "set-03-2023q1-vs-2024q1"),
    set04: pair("saudi-line-progress", "set-04-2024q1-vs-2025q1"),
  },
} as const satisfies Record<string, Record<string, EoImagePair>>;
