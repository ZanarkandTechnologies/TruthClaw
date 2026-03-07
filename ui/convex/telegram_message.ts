/**
 * TRUTHCLAW TELEGRAM MESSAGE
 * ==========================
 * Pure formatter for Telegram-ready TruthClaw project briefs.
 *
 * KEY CONCEPTS:
 * - Telegram messages should stay short, readable, and evidence-bounded.
 * - The formatter prefers registered evidence links over local artifact paths.
 * - This helper stays pure so it can be tested without Convex runtime dependencies.
 *
 * USAGE:
 * - `telegram.ts` uses this when publishing a project brief.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 */

export interface TelegramEvidenceItem {
  label: string;
  href?: string;
  value?: string;
}

export interface TelegramProjectView {
  country: string;
  title: string;
  sdg: string;
  status: string;
  confidence: string;
  claimText: string;
  evidence: TelegramEvidenceItem[];
}

export function buildTelegramMessage(project: TelegramProjectView): string {
  const supportingArtifact = project.evidence.find((item) => item.href) ?? project.evidence[0] ?? null;
  let evidenceLine = "Evidence: pending artifact registration";

  if (supportingArtifact) {
    if (supportingArtifact.href) {
      evidenceLine = `Evidence: ${supportingArtifact.label} ${supportingArtifact.href}`;
    } else if (supportingArtifact.value) {
      evidenceLine = `Evidence: ${supportingArtifact.label} ${supportingArtifact.value}`;
    } else {
      evidenceLine = `Evidence: ${supportingArtifact.label}`;
    }
  }

  return [
    `TruthClaw update: ${project.title}`,
    `${project.country} | ${project.sdg}`,
    `Status: ${project.status.replace("_", " ")} | Confidence: ${project.confidence}`,
    project.claimText,
    evidenceLine,
  ].join("\n");
}
