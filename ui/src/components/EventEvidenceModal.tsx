/**
 * EVENT EVIDENCE MODAL
 * ====================
 * Project drill-down modal for TruthClaw's watchlist pins.
 *
 * KEY CONCEPTS:
 * - Each modal is scoped to one tracked event.
 * - Observations are grouped so analysts can scan signal by theme.
 * - Evidence and updates stay concise for judge-friendly review.
 *
 * USAGE:
 * - Pass the active `event` when a pin is selected.
 * - Close via backdrop, button, or Escape.
 *
 * MEMORY REFERENCES:
 * - MEM-0141
 */

import { useEffect, useId, useRef, type ReactElement } from "react";

import type { WatchEvent } from "../types/watchlist";

interface EventEvidenceModalProps {
  event: WatchEvent | null;
  onClose: () => void;
}

function formatWindowLabel(start: string, end: string): string {
  return `${start} -> ${end}`;
}

function getStatusLabel(status: WatchEvent["status"]): string {
  return status.replace("_", " ");
}

export function EventEvidenceModal({
  event,
  onClose,
}: EventEvidenceModalProps): ReactElement | null {
  const modalRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!event) {
      return undefined;
    }

    const previousFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [];
    const firstFocusable = focusableElements[0] ?? modalRef.current;
    firstFocusable?.focus();

    const handleKeyDown = (modalEvent: KeyboardEvent): void => {
      if (modalEvent.key === "Escape") {
        onClose();
        return;
      }

      if (modalEvent.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusable = modalRef.current.querySelectorAll<HTMLElement>(focusableSelector);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        modalEvent.preventDefault();
        modalRef.current.focus();
        return;
      }

      if (modalEvent.shiftKey && document.activeElement === first) {
        modalEvent.preventDefault();
        last.focus();
      } else if (!modalEvent.shiftKey && document.activeElement === last) {
        modalEvent.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocused?.focus();
    };
  }, [event, onClose]);

  if (!event) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-30 flex items-start justify-center px-5 py-10 sm:px-6">
      <button
        type="button"
        aria-label="Close event evidence modal"
        className="absolute inset-0 bg-[rgba(1,3,10,0.84)] backdrop-blur-[2px]"
        onClick={onClose}
      />
      <article
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="relative z-10 flex max-h-[80vh] w-full max-w-[60rem] flex-col overflow-hidden rounded-[0.25rem] border border-[rgba(132,151,185,0.18)] bg-[rgba(3,8,18,0.96)] shadow-[0_18px_64px_rgba(0,0,0,0.42)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[rgba(255,255,255,0.07)] px-4 py-3.5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[0.25rem] border border-[rgba(96,186,255,0.26)] bg-[rgba(4,10,21,0.92)] px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[#c9e8ff]">
                Truth Locked
              </span>
              <span className="rounded-[0.25rem] border border-[rgba(132,151,185,0.16)] bg-[rgba(4,10,21,0.92)] px-2.5 py-1 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-[rgba(217,225,241,0.84)]">
                {event.sdg}
              </span>
              <span className="rounded-[0.25rem] border border-[rgba(132,151,185,0.16)] bg-[rgba(4,10,21,0.92)] px-2.5 py-1 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-[rgba(217,225,241,0.84)]">
                {getStatusLabel(event.status)}
              </span>
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.3em] text-[rgba(141,159,186,0.78)]">
                {event.country}
              </p>
              <h2
                id={titleId}
                className="mt-2 max-w-3xl font-display text-[1.72rem] font-bold leading-[1.05] text-white sm:text-[1.95rem]"
              >
                {event.title}
              </h2>
            </div>
            <p
              id={descriptionId}
              className="max-w-3xl text-sm leading-6 text-[rgba(150,163,188,0.82)]"
            >
              {event.claimText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[0.2rem] border border-[rgba(132,151,185,0.18)] bg-[rgba(5,12,23,0.96)] px-3 py-1.5 text-sm font-medium text-slate-100 transition hover:border-[rgba(168,186,218,0.34)] hover:bg-[rgba(8,15,28,0.98)]"
          >
            Close
          </button>
        </header>

        <div className="grid gap-0 overflow-y-auto lg:grid-cols-[0.98fr_1.02fr]">
          <section className="space-y-4 border-b border-[rgba(255,255,255,0.07)] px-4 py-4 lg:border-b-0 lg:border-r lg:border-[rgba(255,255,255,0.07)]">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">AOI</p>
                <p className="mt-2 text-sm font-medium text-white">{event.aoi.label}</p>
              </div>
              <div className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">Mode</p>
                <p className="mt-2 text-sm font-medium text-white">{event.analysisMode}</p>
              </div>
              <div className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">
                  Confidence
                </p>
                <p className="mt-2 text-sm font-medium capitalize text-white">{event.confidence}</p>
              </div>
              <div className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">Publish</p>
                <p className="mt-2 text-sm font-medium text-white">{event.publishChannels.join(" • ")}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[0.35rem] border border-[rgba(255,255,255,0.07)] bg-[rgba(2,7,19,0.94)] p-4">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(138,154,185,0.78)]">
                  Baseline window
                </p>
                <p className="mt-2 text-sm font-medium text-white">
                  {formatWindowLabel(event.beforeWindow.start, event.beforeWindow.end)}
                </p>
              </div>
              <div className="rounded-[0.35rem] border border-[rgba(255,255,255,0.07)] bg-[rgba(2,7,19,0.94)] p-4">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(138,154,185,0.78)]">
                  Current check
                </p>
                <p className="mt-2 text-sm font-medium text-white">
                  {formatWindowLabel(event.afterWindow.start, event.afterWindow.end)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[rgba(141,159,186,0.78)]">
                    AI observations
                  </p>
                  <h3 className="mt-2 font-display text-xl text-white">Grouped analyst notes</h3>
                </div>
                {event.claimSourceUrl ? (
                  <a
                    href={event.claimSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-[rgba(217,225,241,0.84)] underline decoration-white/18 underline-offset-4 hover:text-white"
                  >
                    View source claim
                  </a>
                ) : null}
              </div>

              <div className="grid gap-3">
                {event.observations.length > 0 ? (
                  event.observations.map((group) => (
                    <section
                      key={group.id}
                      className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-4"
                    >
                      <div className="space-y-1.5">
                        <h4 className="text-base font-semibold text-white">{group.title}</h4>
                        <p className="text-sm leading-6 text-[rgba(150,163,188,0.82)]">{group.summary}</p>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-[0.3rem] border border-[rgba(132,151,185,0.12)] bg-[rgba(5,12,23,0.96)] px-3 py-2.5 text-sm leading-6 text-[rgba(217,225,241,0.84)]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))
                ) : (
                  <div className="rounded-[0.35rem] border border-dashed border-[rgba(132,151,185,0.18)] bg-[rgba(4,10,21,0.88)] p-4 text-sm text-[rgba(217,225,241,0.84)]">
                    No grouped observations are attached to this event yet.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-4 px-4 py-4">
            <div className="space-y-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[rgba(141,159,186,0.78)]">
                  Evidence stack
                </p>
                <h3 className="mt-2 font-display text-xl text-white">Locked proof package</h3>
              </div>

              <div className="grid gap-3">
                {event.evidence.length > 0 ? (
                  event.evidence.map((item) => (
                    <section
                      key={item.id}
                      className="rounded-[0.35rem] border border-[rgba(132,151,185,0.14)] bg-[rgba(4,10,21,0.88)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[rgba(141,159,186,0.78)]">
                            {item.kind}
                          </p>
                          <h4 className="mt-2 text-base font-semibold text-white">{item.label}</h4>
                        </div>
                        {item.value ? (
                          <span className="rounded-[0.25rem] border border-[rgba(255,255,255,0.07)] bg-[rgba(2,7,19,0.94)] px-2.5 py-1 text-xs font-semibold text-[rgba(217,225,241,0.84)]">
                            {item.value}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">{item.summary}</p>
                      {item.detail ? (
                        <p className="mt-2 text-sm leading-6 text-[rgba(141,159,186,0.78)]">{item.detail}</p>
                      ) : null}
                      {item.href ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex text-xs font-medium text-[rgba(217,225,241,0.84)] underline decoration-white/18 underline-offset-4 hover:text-white"
                        >
                          Open evidence source
                        </a>
                      ) : null}
                    </section>
                  ))
                ) : (
                  <div className="rounded-[0.35rem] border border-dashed border-[rgba(132,151,185,0.18)] bg-[rgba(4,10,21,0.88)] p-4 text-sm text-[rgba(217,225,241,0.84)]">
                    Evidence cards will appear here when TruthClaw locks an investigation packet.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.24em] text-[rgba(141,159,186,0.78)]">
                  Event timeline
                </p>
                <h3 className="mt-2 font-display text-xl text-white">Latest updates</h3>
              </div>
              <div className="space-y-2.5">
                {event.updates.length > 0 ? (
                  event.updates.map((update) => (
                    <section
                      key={update.id}
                      className="rounded-[0.35rem] border border-[rgba(132,151,185,0.12)] bg-[rgba(5,12,23,0.96)] p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <h4 className="text-sm font-semibold text-white">{update.title}</h4>
                        <span className="text-[0.65rem] uppercase tracking-[0.18em] text-[rgba(141,159,186,0.78)]">
                          {update.ts}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[rgba(150,163,188,0.82)]">{update.detail}</p>
                    </section>
                  ))
                ) : (
                  <div className="rounded-[0.35rem] border border-dashed border-[rgba(132,151,185,0.18)] bg-[rgba(4,10,21,0.88)] p-4 text-sm text-[rgba(217,225,241,0.84)]">
                    No timeline updates are attached to this event yet.
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
