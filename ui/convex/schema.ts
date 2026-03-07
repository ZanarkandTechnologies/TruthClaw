import { defineSchema, defineTable } from "convex/server";

import {
  artifactFields,
  projectFields,
  projectUpdateFields,
} from "./contracts";

export default defineSchema({
  projects: defineTable(projectFields)
    .index("by_projectId", ["projectId"])
    .index("by_status", ["status"]),
  projectUpdates: defineTable(projectUpdateFields)
    .index("by_projectId", ["projectId"])
    .index("by_projectId_and_ts", ["projectId", "ts"]),
  artifacts: defineTable(artifactFields)
    .index("by_projectId", ["projectId"])
    .index("by_projectId_and_createdAt", ["projectId", "createdAt"]),
});
