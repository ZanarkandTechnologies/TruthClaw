/**
 * EVIDENCE GLOBE
 * ==============
 * Interactive globe surface for exploring TruthClaw's seeded investigations.
 *
 * KEY CONCEPTS:
 * - The globe is the primary navigation surface for the watchlist.
 * - Pins represent seeded events with one visible AOI each.
 * - Camera movement stays lightweight and demo-friendly.
 *
 * USAGE:
 * - Pass `events` to render clickable pins.
 * - Pass `selectedEventId` to focus and highlight one event.
 * - Listen to `onSelectEvent` to open the evidence modal upstream.
 *
 * MEMORY REFERENCES:
 * - MEM-0141
 */

import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";

import type { WatchEvent } from "../types/watchlist";

const GLOBE_IMAGE_URL = "/earth-night.jpg";

interface EvidenceGlobeProps {
  events: WatchEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
}

interface GlobeSize {
  width: number;
  height: number;
}

interface EventArc {
  id: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: [string, string];
}

function getStatusColor(status: WatchEvent["status"]): string {
  switch (status) {
    case "verified":
      return "#46e0a0";
    case "needs_review":
      return "#ff8b5e";
    case "watching":
      return "#52b7ff";
    default:
      return "#c0d5ff";
  }
}

function getSelectedEvent(events: WatchEvent[], selectedEventId: string | null): WatchEvent | null {
  if (!selectedEventId) {
    return null;
  }

  return events.find((event) => event.projectId === selectedEventId) ?? null;
}

export function EvidenceGlobe({
  events,
  selectedEventId,
  onSelectEvent,
}: EvidenceGlobeProps): ReactElement {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [isHoveringPoint, setIsHoveringPoint] = useState(false);
  const [size, setSize] = useState<GlobeSize>(() => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  }));

  const selectedEvent = useMemo(
    () => getSelectedEvent(events, selectedEventId),
    [events, selectedEventId],
  );

  const arcsData = useMemo<EventArc[]>(() => {
    if (events.length < 2) {
      return [];
    }

    return events.map((event, index) => {
      const nextEvent = events[(index + 1) % events.length];
      return {
        id: `${event.projectId}-${nextEvent.projectId}`,
        startLat: event.coordinates.lat,
        startLng: event.coordinates.lng,
        endLat: nextEvent.coordinates.lat,
        endLng: nextEvent.coordinates.lng,
        color: ["rgba(92,199,255,0.85)", "rgba(92,199,255,0.04)"],
      };
    });
  }, [events]);

  useEffect(() => {
    const updateSize = (): void => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateSize();
    window.addEventListener("resize", updateSize);

    return () => {
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) {
      return;
    }

    if (!selectedEvent) {
      globe.pointOfView({ lat: 16, lng: 8, altitude: 1.22 }, 1200);
      return;
    }

    globe.pointOfView(
      {
        lat: selectedEvent.coordinates.lat,
        lng: selectedEvent.coordinates.lng,
        altitude: 1.28,
      },
      1200,
    );
  }, [selectedEvent]);

  if (size.width === 0 || size.height === 0) {
    return <div className="absolute inset-0 h-screen w-screen" />;
  }

  return (
    <div className="absolute inset-0 h-screen w-screen">
      <Globe
        ref={globeRef}
        width={size.width}
        height={size.height}
        globeImageUrl={GLOBE_IMAGE_URL}
        backgroundColor="rgba(0,0,0,0)"
        showAtmosphere
        atmosphereColor="#5cc7ff"
        atmosphereAltitude={0.23}
        arcsData={arcsData}
        arcStartLat={(arc) => (arc as EventArc).startLat}
        arcStartLng={(arc) => (arc as EventArc).startLng}
        arcEndLat={(arc) => (arc as EventArc).endLat}
        arcEndLng={(arc) => (arc as EventArc).endLng}
        arcColor={(arc: object) => (arc as EventArc).color}
        arcStroke={0.35}
        arcDashLength={0.32}
        arcDashGap={0.14}
        arcDashAnimateTime={4200}
        arcAltitudeAutoScale={0.18}
        pointsData={events}
        pointLat={(event) => (event as WatchEvent).coordinates.lat}
        pointLng={(event) => (event as WatchEvent).coordinates.lng}
        pointColor={(event) => getStatusColor((event as WatchEvent).status)}
        pointAltitude={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 0.2 : 0.08
        }
        pointRadius={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 0.52 : 0.28
        }
        pointLabel={(event) => {
          const watchEvent = event as WatchEvent;
          return `
            <div style="padding:8px 10px;border-radius:12px;background:rgba(7,11,28,0.92);border:1px solid rgba(92,199,255,0.35);color:#f5f8ff;font-family:IBM Plex Sans, sans-serif;max-width:220px">
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:#8fc8ff;margin-bottom:4px">${watchEvent.sdg}</div>
              <div style="font-size:14px;font-weight:700;margin-bottom:4px">${watchEvent.title}</div>
              <div style="font-size:12px;line-height:1.4;color:#bfd3ff">${watchEvent.country} • ${watchEvent.status.replace("_", " ")}</div>
            </div>
          `;
        }}
        ringsData={events}
        ringLat={(event) => (event as WatchEvent).coordinates.lat}
        ringLng={(event) => (event as WatchEvent).coordinates.lng}
        ringColor={(event: object) => {
          const watchEvent = event as WatchEvent;
          const color = getStatusColor(watchEvent.status);
          return watchEvent.projectId === selectedEventId
            ? [color, "rgba(92,199,255,0.18)"]
            : [color, "rgba(92,199,255,0)"];
        }}
        ringMaxRadius={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 5.8 : 2.8
        }
        ringPropagationSpeed={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 3.1 : 1.2
        }
        ringRepeatPeriod={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 1100 : 2000
        }
        labelsData={selectedEvent ? [selectedEvent] : events.slice(0, 2)}
        labelLat={(event) => (event as WatchEvent).coordinates.lat}
        labelLng={(event) => (event as WatchEvent).coordinates.lng}
        labelText={(event) => (event as WatchEvent).country}
        labelColor={() => "#d9edff"}
        labelAltitude={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 0.26 : 0.18
        }
        labelSize={(event) =>
          (event as WatchEvent).projectId === selectedEventId ? 1.45 : 0.92
        }
        labelDotRadius={() => 0.22}
        labelIncludeDot={() => true}
        labelResolution={2}
        onPointClick={(eventObject) => {
          const watchEvent = eventObject as WatchEvent;
          onSelectEvent(watchEvent.projectId);
        }}
        onPointHover={(point) => {
          setIsHoveringPoint(Boolean(point));
        }}
        showPointerCursor={() => isHoveringPoint}
      />
    </div>
  );
}
