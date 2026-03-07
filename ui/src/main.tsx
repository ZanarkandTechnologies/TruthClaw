/**
 * TRUTHCLAW ENTRYPOINT
 * ===================
 * Bootstraps the UI in either Convex-backed or seeded-only demo mode.
 *
 * KEY CONCEPTS:
 * - Convex is optional for local demo boot so the seeded dossier can still render.
 * - When `VITE_CONVEX_URL` is present, Convex-backed records override seed data.
 * - When it is absent, the app renders the seeded globe shell only.
 *
 * USAGE:
 * - Use `VITE_CONVEX_URL` for live Convex data.
 * - Omit `VITE_CONVEX_URL` for seeded-only hackathon demos.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 * - MEM-0146
 */

import { StrictMode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App, { TruthClawAppShell } from "./App.tsx";

const convexUrl = import.meta.env.VITE_CONVEX_URL;

const root = createRoot(document.getElementById("root")!);

if (convexUrl) {
  const convex = new ConvexReactClient(convexUrl);
  root.render(
    <StrictMode>
      <ConvexProvider client={convex}>
        <App />
      </ConvexProvider>
    </StrictMode>,
  );
} else {
  root.render(
    <StrictMode>
      <TruthClawAppShell />
    </StrictMode>,
  );
}
