/**
 * TRUTHCLAW APP
 * =============
 * Single-screen globe experience for seeded evidence tracking.
 *
 * KEY CONCEPTS:
 * - The globe is the primary navigation surface.
 * - Seeded watchlist records provide the demo fallback when Convex has no data yet.
 * - Convex-backed records override seed records when the agent persists live projects.
 *
 * USAGE:
 * - Load the app and rotate the globe.
 * - Click a pin or watchlist card to inspect the evidence modal.
 *
 * MEMORY REFERENCES:
 * - MEM-0141
 * - MEM-0144
 * - MEM-0146
 */

import { useEffect, useMemo, useState, type ReactElement } from "react";
import { useQuery } from "convex/react";

import { api } from "../convex/_generated/api";
import { EventEvidenceModal } from "./components/EventEvidenceModal";
import { EvidenceGlobe } from "./components/EvidenceGlobe";
import { watchlistSeed } from "./data/watchlistSeed";
import { mergeWatchEvents, type PersistedWatchEvent } from "./lib/watchEvents";
import type { WatchEvent } from "./types/watchlist";

function getStatusCount(events: WatchEvent[], status: WatchEvent["status"]): number {
  return events.filter((event) => event.status === status).length;
}

function getPrimaryEvent(events: WatchEvent[]): WatchEvent | null {
  return events[0] ?? null;
}

function getActiveEvent(
  events: WatchEvent[],
  activeEventId: string | null,
  fallback: WatchEvent | null,
): WatchEvent | null {
  if (!activeEventId) {
    return fallback;
  }

  return events.find((event) => event.projectId === activeEventId) ?? fallback;
}

function getSessionCount(event: WatchEvent | null): number {
  return event?.openClawSessions?.length ?? 0;
}

interface TruthClawAppShellProps {
  persistedEvents?: PersistedWatchEvent[];
}

export function TruthClawAppShell({
  persistedEvents = [],
}: TruthClawAppShellProps): ReactElement {
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [modalEventId, setModalEventId] = useState<string | null>(null);

  const events = useMemo(() => mergeWatchEvents(watchlistSeed, persistedEvents), [persistedEvents]);

  const primaryEvent = useMemo(() => getPrimaryEvent(events), [events]);

  const activeEvent = useMemo(
    () => getActiveEvent(events, activeEventId, primaryEvent),
    [activeEventId, events, primaryEvent],
  );

  const modalEvent = useMemo(
    () => events.find((event) => event.projectId === modalEventId) ?? null,
    [events, modalEventId],
  );

  useEffect(() => {
    document.title = "TruthClaw Evidence Globe";
  }, []);

  const handleActivateEvent = (eventId: string): void => {
    setActiveEventId(eventId);
  };

  const handleOpenEvent = (eventId: string): void => {
    setActiveEventId(eventId);
    setModalEventId(eventId);
  };

  return (
    <div className="truthclaw-shell">
      <main className="relative h-screen overflow-hidden">
        <div className="absolute inset-0 truthclaw-background" />
        <div className="truthclaw-stars absolute inset-0" />
        <div className="truthclaw-scanline absolute inset-0" />

        <div className="absolute inset-0 h-screen">
          <EvidenceGlobe
            events={events}
            selectedEventId={activeEvent?.projectId ?? null}
            onSelectEvent={handleOpenEvent}
          />
        </div>

        <div className="pointer-events-none absolute inset-0">
          <header className="pointer-events-auto absolute left-4 right-4 top-4 z-20 flex flex-col gap-4 lg:left-5 lg:right-5">
            <div className="flex items-start justify-between gap-4">
              <section className="truthclaw-panel truthclaw-panel-tight max-w-[15rem]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="truthclaw-kicker">TruthClaw / Orbital</p>
                    <h1 className="mt-2 font-display text-xl uppercase tracking-[0.22em] text-white">
                      Global watch
                    </h1>
                  </div>
                  <div className="truthclaw-status-dot" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="truthclaw-chip truthclaw-chip-live">online</span>
                  <span className="truthclaw-chip">sdg-linked</span>
                  <span className="truthclaw-chip">seeded briefings</span>
                </div>
              </section>

              <section className="truthclaw-panel truthclaw-panel-tight hidden min-w-[20rem] max-w-[24rem] flex-1 lg:block">
                <div className="flex items-center justify-between gap-3">
                  <p className="truthclaw-kicker">Intel feed</p>
                  <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-500">
                    {events.length} watches live
                  </p>
                </div>
                <div className="mt-3 truthclaw-target-bar">
                  <span className="truthclaw-target-label">Acquiring target</span>
                  <span className="truthclaw-target-value">
                    {activeEvent?.country ?? primaryEvent?.country ?? "Brazil"}
                  </span>
                </div>
              </section>

              <aside className="truthclaw-panel truthclaw-panel-tight hidden min-w-[14rem] gap-2 md:grid">
                <div className="truthclaw-stat">
                  <span className="truthclaw-stat-label">Tracked events</span>
                  <strong className="truthclaw-stat-value">{events.length}</strong>
                </div>
                <div className="truthclaw-stat">
                  <span className="truthclaw-stat-label">Verified lanes</span>
                  <strong className="truthclaw-stat-value">
                    {getStatusCount(events, "verified")}
                  </strong>
                </div>
                <div className="truthclaw-stat">
                  <span className="truthclaw-stat-label">Need review</span>
                  <strong className="truthclaw-stat-value">
                    {getStatusCount(events, "needs_review")}
                  </strong>
                </div>
              </aside>
            </div>
          </header>

          <aside className="pointer-events-auto absolute right-4 top-24 z-20 hidden w-[16rem] lg:block">
            {activeEvent ? (
              <section className="truthclaw-panel truthclaw-brief-panel">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="truthclaw-kicker">Intelligence brief</p>
                    <h2 className="mt-3 text-xl font-semibold text-white">{activeEvent.country}</h2>
                  </div>
                  <span className="truthclaw-chip">{activeEvent.sdg}</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-300">{activeEvent.title}</p>
                <div className="mt-4 space-y-2">
                  {(activeEvent.heroNarrative ?? activeEvent.observations.map((group) => group.summary))
                    .slice(0, 2)
                    .map((summary, index) => (
                      <div key={`${activeEvent.projectId}-brief-${index}`} className="truthclaw-brief-row">
                        <span className="truthclaw-brief-bullet" />
                        <p className="text-xs leading-5 text-slate-300">{summary}</p>
                      </div>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenEvent(activeEvent.projectId)}
                  className="truthclaw-action mt-5 w-full"
                >
                  Open event brief
                </button>
              </section>
            ) : null}
          </aside>

          <aside className="pointer-events-auto absolute left-4 top-[19rem] z-20 hidden w-[17rem] md:block">
            {activeEvent ? (
              <section className="truthclaw-panel truthclaw-panel-tight">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="truthclaw-kicker">OpenClaw heartbeat</p>
                    <h3 className="mt-2 font-display text-lg text-white">Session log</h3>
                  </div>
                  <span className="truthclaw-chip truthclaw-chip-live">online</span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="truthclaw-stat">
                    <span className="truthclaw-stat-label">Last active</span>
                    <strong className="text-sm text-white">
                      {activeEvent.lastHeartbeatAt ?? "Awaiting sync"}
                    </strong>
                  </div>
                  <div className="truthclaw-stat">
                    <span className="truthclaw-stat-label">Sessions</span>
                    <strong className="truthclaw-stat-value">{getSessionCount(activeEvent)}</strong>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {activeEvent.openClawSessions?.slice(0, 4).map((session) => (
                    <article key={session.id} className="truthclaw-session-row">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[0.62rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">
                            {session.ts}
                          </p>
                          <h4 className="mt-1 text-sm font-semibold text-white">{session.action}</h4>
                        </div>
                        <span className={`truthclaw-session-status truthclaw-session-status-${session.status}`}>
                          {session.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[rgba(217,225,241,0.84)]">
                        {session.result}
                      </p>
                      {session.nextAction ? (
                        <p className="mt-1 text-[0.62rem] uppercase tracking-[0.18em] text-[rgba(141,159,186,0.78)]">
                          next: {session.nextAction}
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </aside>

          <aside className="pointer-events-auto absolute bottom-4 left-1/2 z-10 w-[min(88vw,48rem)] -translate-x-1/2 lg:bottom-5">
            <section className="truthclaw-panel truthclaw-panel-tight">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="truthclaw-kicker">Tracked events</p>
                </div>
                <p className="hidden text-[0.62rem] uppercase tracking-[0.28em] text-slate-500 lg:block">
                  Click a pin or module to open the locked brief
                </p>
              </div>

              <div className="mt-3 flex snap-x gap-2 overflow-x-auto pb-1">
                {events.map((event) => (
                  <button
                    key={event.projectId}
                    type="button"
                    onClick={() => handleOpenEvent(event.projectId)}
                    onMouseEnter={() => handleActivateEvent(event.projectId)}
                    className={`truthclaw-event-pill ${
                      activeEvent?.projectId === event.projectId
                        ? "truthclaw-event-pill-active"
                        : ""
                    }`}
                  >
                    <span className="truthclaw-event-code">{event.sdg}</span>
                    <span className="truthclaw-event-country">{event.country}</span>
                    <span className="truthclaw-event-type">{event.visibilityType}</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <EventEvidenceModal
        event={modalEvent}
        onClose={() => setModalEventId(null)}
      />
    </div>
  );
}

export default function App(): ReactElement {
  const persistedEvents = useQuery(api.projects.listProjects, {});
  return <TruthClawAppShell persistedEvents={persistedEvents ?? []} />;
}
