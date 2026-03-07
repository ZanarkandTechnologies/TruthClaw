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
 * - MEM-0146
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

function getVerdictLabel(verdict: NonNullable<WatchEvent["truthclawVerdict"]>["verdict"]): string {
  return verdict.replace("_", " ");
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
        className="relative z-10 flex max-h-[88vh] w-full max-w-[76rem] flex-col overflow-hidden rounded-[0.25rem] border border-[rgba(132,151,185,0.18)] bg-[rgba(3,8,18,0.96)] shadow-[0_18px_64px_rgba(0,0,0,0.42)]"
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
              {event.truthclawVerdict ? (
                <span
                  className={`truthclaw-verdict-pill truthclaw-verdict-pill-${event.truthclawVerdict.verdict}`}
                >
                  {getVerdictLabel(event.truthclawVerdict.verdict)}
                </span>
              ) : null}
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

        <div className="overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          <section className="truthclaw-dossier-grid">
            <div className="truthclaw-dossier-hero">
              <div className="truthclaw-dossier-section">
                <p className="truthclaw-kicker">Pledge under review</p>
                <h3 className="mt-2 font-display text-2xl text-white">
                  {event.pledge?.title ?? event.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                  {event.pledge?.summary ?? event.claimText}
                </p>
                {event.heroNarrative?.length ? (
                  <div className="mt-4 space-y-3">
                    {event.heroNarrative.map((paragraph, index) => (
                      <p
                        key={`${event.projectId}-hero-${index}`}
                        className="text-sm leading-6 text-[rgba(150,163,188,0.82)]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="truthclaw-dossier-side">
                {event.truthclawVerdict ? (
                  <section className="truthclaw-dossier-card">
                    <p className="truthclaw-kicker">TruthClaw verdict</p>
                    <h4 className="mt-2 font-display text-xl text-white">
                      {event.truthclawVerdict.title}
                    </h4>
                    <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                      {event.truthclawVerdict.summary}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                      {event.truthclawVerdict.rationale}
                    </p>
                    {event.truthclawVerdict.confidenceNote ? (
                      <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[rgba(141,159,186,0.78)]">
                        {event.truthclawVerdict.confidenceNote}
                      </p>
                    ) : null}
                  </section>
                ) : null}

                <section className="truthclaw-dossier-card">
                  <p className="truthclaw-kicker">Investigation settings</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="truthclaw-info-card">
                      <span className="truthclaw-info-label">AOI</span>
                      <span className="truthclaw-info-value">{event.aoi.label}</span>
                    </div>
                    <div className="truthclaw-info-card">
                      <span className="truthclaw-info-label">Mode</span>
                      <span className="truthclaw-info-value">{event.analysisMode}</span>
                    </div>
                    <div className="truthclaw-info-card">
                      <span className="truthclaw-info-label">Baseline</span>
                      <span className="truthclaw-info-value">
                        {formatWindowLabel(event.beforeWindow.start, event.beforeWindow.end)}
                      </span>
                    </div>
                    <div className="truthclaw-info-card">
                      <span className="truthclaw-info-label">Current check</span>
                      <span className="truthclaw-info-value">
                        {formatWindowLabel(event.afterWindow.start, event.afterWindow.end)}
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <section className="truthclaw-claim-band">
              <article className="truthclaw-dossier-card">
                <p className="truthclaw-kicker">Official claim</p>
                <h4 className="mt-2 text-lg font-semibold text-white">What was promised</h4>
                <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                  {event.officialClaim ?? event.claimText}
                </p>
                {event.claimSourceUrl ? (
                  <a
                    href={event.claimSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex text-xs font-medium text-[rgba(217,225,241,0.84)] underline decoration-white/18 underline-offset-4 hover:text-white"
                  >
                    View source claim
                  </a>
                ) : null}
              </article>

              <article className="truthclaw-dossier-card">
                <p className="truthclaw-kicker">TruthClaw read</p>
                <h4 className="mt-2 text-lg font-semibold text-white">What the imagery supports</h4>
                <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                  {event.truthclawVerdict?.summary ??
                    "TruthClaw is still collecting enough evidence to score this claim cleanly."}
                </p>
                {event.truthclawVerdict?.limitations?.length ? (
                  <ul className="mt-4 space-y-2">
                    {event.truthclawVerdict.limitations.map((limitation, index) => (
                      <li
                        key={`${event.projectId}-limitation-${index}`}
                        className="rounded-[0.3rem] border border-[rgba(132,151,185,0.12)] bg-[rgba(5,12,23,0.96)] px-3 py-2.5 text-sm leading-6 text-[rgba(150,163,188,0.82)]"
                      >
                        {limitation}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            </section>

            {event.keyMetrics?.length ? (
              <section className="truthclaw-dossier-section">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="truthclaw-kicker">Signal summary</p>
                    <h3 className="mt-2 font-display text-xl text-white">Fast metrics for judges</h3>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {event.keyMetrics.map((metric) => (
                    <article
                      key={metric.id}
                      className={`truthclaw-metric-card truthclaw-metric-card-${metric.tone}`}
                    >
                      <span className="truthclaw-info-label">{metric.label}</span>
                      <strong className="truthclaw-metric-value">{metric.value}</strong>
                      {metric.detail ? (
                        <p className="text-sm leading-6 text-[rgba(150,163,188,0.82)]">{metric.detail}</p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="truthclaw-dossier-section">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="truthclaw-kicker">Chronological image timeline</p>
                  <h3 className="mt-2 font-display text-xl text-white">Orbital evidence progression</h3>
                </div>
              </div>
              <div className="mt-4 space-y-5">
                {event.imageComparisons?.length ? (
                  event.imageComparisons.map((comparison) => (
                    <article key={comparison.id} className="truthclaw-comparison-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="truthclaw-kicker">{comparison.label}</p>
                          <h4 className="mt-2 text-lg font-semibold text-white">
                            {comparison.beforeDate} {"->"} {comparison.afterDate}
                          </h4>
                        </div>
                        {comparison.metricLabel && comparison.metricValue ? (
                          <div className="truthclaw-comparison-metric">
                            <span className="truthclaw-info-label">{comparison.metricLabel}</span>
                            <strong className="truthclaw-metric-value">{comparison.metricValue}</strong>
                          </div>
                        ) : null}
                      </div>
                      <div className="mt-4 grid gap-3 lg:grid-cols-2">
                        <figure className="truthclaw-image-frame">
                          <img
                            src={comparison.beforeImage}
                            alt={`${event.country} before view for ${comparison.beforeDate}`}
                            className="truthclaw-comparison-image"
                            loading="lazy"
                          />
                          <figcaption className="truthclaw-image-caption">
                            Before: {comparison.beforeDate}
                          </figcaption>
                        </figure>
                        <figure className="truthclaw-image-frame">
                          <img
                            src={comparison.afterImage}
                            alt={`${event.country} after view for ${comparison.afterDate}`}
                            className="truthclaw-comparison-image"
                            loading="lazy"
                          />
                          <figcaption className="truthclaw-image-caption">
                            After: {comparison.afterDate}
                          </figcaption>
                        </figure>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                        {comparison.caption}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                        {comparison.finding}
                      </p>
                    </article>
                  ))
                ) : (
                  <div className="rounded-[0.35rem] border border-dashed border-[rgba(132,151,185,0.18)] bg-[rgba(4,10,21,0.88)] p-4 text-sm text-[rgba(217,225,241,0.84)]">
                    No before/after image timeline is attached to this event yet.
                  </div>
                )}
              </div>
            </section>

            <section className="truthclaw-dossier-columns">
              <div className="truthclaw-dossier-section">
                <p className="truthclaw-kicker">Fact-check cards</p>
                <h3 className="mt-2 font-display text-xl text-white">Claim vs evidence</h3>
                <div className="mt-4 grid gap-3">
                  {event.factCheckCards?.length ? (
                    event.factCheckCards.map((card) => (
                      <article key={card.id} className="truthclaw-dossier-card">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`truthclaw-verdict-pill truthclaw-verdict-pill-${card.verdict}`}
                          >
                            {getVerdictLabel(card.verdict)}
                          </span>
                          <h4 className="text-base font-semibold text-white">{card.title}</h4>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[rgba(217,225,241,0.84)]">
                          {card.claim}
                        </p>
                        <p className="mt-3 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                          {card.evidenceSummary}
                        </p>
                        {card.implication ? (
                          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[rgba(141,159,186,0.78)]">
                            {card.implication}
                          </p>
                        ) : null}
                      </article>
                    ))
                  ) : (
                    <div className="rounded-[0.35rem] border border-dashed border-[rgba(132,151,185,0.18)] bg-[rgba(4,10,21,0.88)] p-4 text-sm text-[rgba(217,225,241,0.84)]">
                      Fact-check cards will appear here once TruthClaw has a scored claim.
                    </div>
                  )}
                </div>
              </div>

              <div className="truthclaw-dossier-section">
                <p className="truthclaw-kicker">Chron updates</p>
                <h3 className="mt-2 font-display text-xl text-white">Investigation log</h3>
                <div className="mt-4 space-y-3">
                  {(event.timelineMoments ?? event.updates).map((update) => (
                    <article key={update.id} className="truthclaw-timeline-card">
                      <div className="flex items-center justify-between gap-4">
                        <h4 className="text-sm font-semibold text-white">{update.title}</h4>
                        <span className="text-[0.65rem] uppercase tracking-[0.18em] text-[rgba(141,159,186,0.78)]">
                          {update.ts}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                        {update.detail}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section className="truthclaw-dossier-columns">
              <div className="truthclaw-dossier-section">
                <p className="truthclaw-kicker">Analyst notes</p>
                <h3 className="mt-2 font-display text-xl text-white">What to say out loud</h3>
                <div className="mt-4 grid gap-3">
                  {event.observations.map((group) => (
                    <article key={group.id} className="truthclaw-dossier-card">
                      <h4 className="text-base font-semibold text-white">{group.title}</h4>
                      <p className="mt-2 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                        {group.summary}
                      </p>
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
                    </article>
                  ))}
                </div>
              </div>

              <div className="truthclaw-dossier-section">
                <p className="truthclaw-kicker">Sources and outputs</p>
                <h3 className="mt-2 font-display text-xl text-white">Support links</h3>
                <div className="mt-4 space-y-3">
                  {event.sources?.map((source) => (
                    <a
                      key={source.id}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="truthclaw-source-card"
                    >
                      <span className="truthclaw-info-label">{source.kind}</span>
                      <strong className="mt-2 block text-sm text-white">{source.label}</strong>
                      {source.note ? (
                        <span className="mt-2 block text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                          {source.note}
                        </span>
                      ) : null}
                    </a>
                  ))}
                  {event.evidence.map((item) => (
                    <article key={item.id} className="truthclaw-dossier-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="truthclaw-info-label">{item.kind}</span>
                          <h4 className="mt-2 text-sm font-semibold text-white">{item.label}</h4>
                        </div>
                        {item.value ? (
                          <span className="text-sm font-semibold text-[rgba(217,225,241,0.84)]">
                            {item.value}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[rgba(150,163,188,0.82)]">
                        {item.summary}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </section>
        </div>
      </article>
    </div>
  );
}
