import { describe, expect, it } from "vitest";

import { buildTelegramMessage } from "../../convex/telegram_message";

describe("buildTelegramMessage", () => {
  it("prefers evidence links when available", () => {
    const message = buildTelegramMessage({
      country: "Saudi Arabia",
      title: "Is The Line actually progressing?",
      sdg: "SDG9",
      status: "needs_review",
      confidence: "medium",
      claimText: "Visible change remains under review.",
      evidence: [
        {
          label: "TruthClaw report",
          href: "https://example.com/report.png",
        },
      ],
    });

    expect(message).toContain("TruthClaw update: Is The Line actually progressing?");
    expect(message).toContain("Evidence: TruthClaw report https://example.com/report.png");
  });

  it("falls back to a placeholder when no evidence exists", () => {
    const message = buildTelegramMessage({
      country: "Chad",
      title: "Has reservoir recovery actually happened?",
      sdg: "SDG6",
      status: "watching",
      confidence: "high",
      claimText: "Visible water recovery remains the current hypothesis.",
      evidence: [],
    });

    expect(message).toContain("Evidence: pending artifact registration");
  });
});
