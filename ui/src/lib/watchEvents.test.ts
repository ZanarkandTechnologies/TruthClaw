import { describe, expect, it } from "vitest";

import { watchlistSeed } from "../data/watchlistSeed";
import { mergeWatchEvents } from "./watchEvents";

describe("mergeWatchEvents", () => {
  it("replaces seeded events with persisted versions that share the same project id", () => {
    const merged = mergeWatchEvents(watchlistSeed, [
      {
        ...watchlistSeed[0],
        title: "Persisted title override",
        notes: ["Persisted record wins."],
      },
    ]);

    expect(merged[0]?.title).toBe("Persisted title override");
    expect(merged[0]?.notes).toEqual(["Persisted record wins."]);
  });

  it("appends brand new persisted projects after the seeded baseline", () => {
    const merged = mergeWatchEvents(watchlistSeed, [
      {
        ...watchlistSeed[0],
        projectId: "new-persisted-project",
        title: "Brand new persisted project",
      },
    ]);

    expect(merged[merged.length - 1]?.projectId).toBe("new-persisted-project");
  });
});
