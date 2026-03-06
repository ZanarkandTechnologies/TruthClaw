#!/usr/bin/env python3
"""
WORLD MONITOR CONTEXT CLI
=========================
Fetches API-first context from World Monitor for one TruthClaw project.

KEY CONCEPTS:
- This CLI is a trigger/context layer, not a proof layer.
- It accepts direct watchlist fields instead of project files.
- It tolerates partial upstream failures and reports them explicitly.

USAGE:
- python3 skills/world-monitor-context/scripts/context_cli.py fetch --project-id saudi-line-progress --country "Saudi Arabia" --bbox "36.96,28.05,37.08,28.16" --keyword "The Line" --keyword NEOM --entity "Saudi Arabia"

MEMORY REFERENCES:
- MEM-0142
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any
from urllib import error, parse, request

BASE_URL = "https://api.worldmonitor.app"
DEFAULT_TIMEOUT_SECONDS = 20


@dataclass(frozen=True)
class EndpointSpec:
    """
    Defines one World Monitor endpoint to query.
    """

    source_id: str
    path: str
    description: str
    response_key: str | None = None
    requires_entity: bool = False


ENDPOINTS: tuple[EndpointSpec, ...] = (
    EndpointSpec(
        source_id="earthquakes",
        path="/api/seismology/v1/list-earthquakes",
        description="Recent earthquake events",
        response_key="earthquakes",
    ),
    EndpointSpec(
        source_id="wildfires",
        path="/api/wildfire/v1/list-fire-detections",
        description="Recent wildfire detections",
        response_key="fireDetections",
    ),
    EndpointSpec(
        source_id="conflict_acled",
        path="/api/conflict/v1/list-acled-events",
        description="Recent ACLED conflict events",
        response_key="events",
    ),
    EndpointSpec(
        source_id="conflict_ucdp",
        path="/api/conflict/v1/list-ucdp-events",
        description="Recent UCDP conflict events",
        response_key="events",
    ),
    EndpointSpec(
        source_id="internet_outages",
        path="/api/infrastructure/v1/list-internet-outages",
        description="Recent internet outage alerts",
        response_key="outages",
    ),
    EndpointSpec(
        source_id="enrichment_signals",
        path="/api/enrichment/signals",
        description="Entity- or country-centric supporting signals",
        response_key="signals",
        requires_entity=True,
    ),
    EndpointSpec(
        source_id="climate_anomalies",
        path="/api/climate/v1/list-climate-anomalies",
        description="Climate anomaly signals (may require auth)",
        response_key="items",
    ),
    EndpointSpec(
        source_id="unrest_events",
        path="/api/unrest/v1/list-unrest-events",
        description="Unrest and protest signals (may require auth)",
        response_key="events",
    ),
)


def iso_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def parse_bbox(text: str) -> list[float]:
    parts = [float(value.strip()) for value in text.split(",")]
    if len(parts) != 4:
        raise ValueError("bbox must contain west,south,east,north")
    west, south, east, north = parts
    if west >= east or south >= north:
        raise ValueError("bbox must satisfy west < east and south < north")
    return parts


def bbox_center(bbox: list[float]) -> tuple[float, float]:
    west, south, east, north = bbox
    return ((south + north) / 2.0, (west + east) / 2.0)


def haversine_km(lat_a: float, lon_a: float, lat_b: float, lon_b: float) -> float:
    """
    Computes great-circle distance between two points.
    """

    radius_km = 6371.0
    phi_a = math.radians(lat_a)
    phi_b = math.radians(lat_b)
    d_phi = math.radians(lat_b - lat_a)
    d_lambda = math.radians(lon_b - lon_a)
    haversine = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi_a) * math.cos(phi_b) * math.sin(d_lambda / 2.0) ** 2
    )
    return 2.0 * radius_km * math.atan2(math.sqrt(haversine), math.sqrt(1.0 - haversine))


def http_get_json(url: str) -> tuple[Any | None, dict[str, Any]]:
    req = request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "TruthClaw-WorldMonitorContext/1.0",
        },
    )
    try:
        with request.urlopen(req, timeout=DEFAULT_TIMEOUT_SECONDS) as response:
            payload = json.loads(response.read().decode("utf-8"))
            return payload, {
                "status": "ok",
                "httpStatus": response.status,
            }
    except error.HTTPError as exc:
        try:
            body = exc.read().decode("utf-8")
        except Exception:
            body = ""
        return None, {
            "status": "restricted" if exc.code in {401, 403} else "http_error",
            "httpStatus": exc.code,
            "error": body[:240] or str(exc),
        }
    except Exception as exc:  # pragma: no cover - network variability
        return None, {
            "status": "network_error",
            "error": str(exc),
        }


def extract_records(payload: Any, response_key: str | None) -> list[dict[str, Any]]:
    if isinstance(payload, list):
        return [record for record in payload if isinstance(record, dict)]
    if not isinstance(payload, dict):
        return []
    candidate_keys = []
    if response_key:
        candidate_keys.append(response_key)
    candidate_keys.extend(["items", "events", "signals", "rows", "results", "data", "outages", "earthquakes", "fireDetections"])
    for key in candidate_keys:
        records = payload.get(key)
        if isinstance(records, list):
            return [record for record in records if isinstance(record, dict)]
    return []


def extract_coords(record: dict[str, Any]) -> tuple[float, float] | None:
    location = record.get("location")
    if isinstance(location, dict):
        latitude = location.get("latitude")
        longitude = location.get("longitude")
        if isinstance(latitude, (int, float)) and isinstance(longitude, (int, float)):
            return float(latitude), float(longitude)
    latitude = record.get("latitude") or record.get("lat")
    longitude = record.get("longitude") or record.get("lon") or record.get("lng")
    if isinstance(latitude, (int, float)) and isinstance(longitude, (int, float)):
        return float(latitude), float(longitude)
    return None


def extract_timestamp(record: dict[str, Any]) -> str | None:
    for key in ("occurredAt", "detectedAt", "timestamp", "dateStart", "dateEnd", "publishedAt", "discoveredAt"):
        value = record.get(key)
        if isinstance(value, (int, float)):
            return datetime.fromtimestamp(float(value) / 1000.0, timezone.utc).replace(microsecond=0).isoformat()
        if isinstance(value, str) and value:
            return value
    return None


def extract_title(record: dict[str, Any]) -> str:
    region = record.get("region")
    if isinstance(region, str) and "brightness" in record:
        return f"Wildfire detection in {region}"
    place = record.get("place")
    if isinstance(place, str) and place.strip():
        return place.strip()
    for key in ("title", "place", "name", "description", "type", "eventType"):
        value = record.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return json.dumps(record, sort_keys=True)[:120]


def extract_link(record: dict[str, Any]) -> str | None:
    for key in ("sourceUrl", "url", "link"):
        value = record.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def searchable_text(record: dict[str, Any]) -> str:
    return json.dumps(record, sort_keys=True).lower()


def build_match_reasons(
    record: dict[str, Any],
    country: str,
    keywords: list[str],
    center: tuple[float, float] | None,
    radius_km: float,
) -> tuple[list[str], float | None]:
    text = searchable_text(record)
    reasons: list[str] = []
    distance_km: float | None = None
    if country.lower() in text:
        reasons.append("country")
    for keyword in keywords:
        lowered = keyword.lower()
        if lowered and lowered in text:
            reasons.append(f"keyword:{keyword}")
    coords = extract_coords(record)
    if coords and center:
        distance_km = haversine_km(center[0], center[1], coords[0], coords[1])
        if distance_km <= radius_km:
            reasons.append(f"geo:{distance_km:.1f}km")
    unique_reasons = list(dict.fromkeys(reasons))
    return unique_reasons, distance_km


def signal_priority(signal: dict[str, Any]) -> tuple[int, float]:
    reason_bonus = len(signal.get("matchReasons", []))
    distance = signal.get("distanceKm")
    return (-reason_bonus, float(distance if isinstance(distance, (int, float)) else 1_000_000.0))


def is_strong_signal(signal: dict[str, Any]) -> bool:
    reasons = signal.get("matchReasons", [])
    if not isinstance(reasons, list):
        return False
    return any(
        isinstance(reason, str) and (reason.startswith("keyword:") or reason.startswith("geo:"))
        for reason in reasons
    )


def context_recommendation(recent_signals: list[dict[str, Any]]) -> str:
    return "context_triggered" if any(is_strong_signal(signal) for signal in recent_signals) else "scheduled_only"


def build_endpoint_url(endpoint: EndpointSpec, entity: str | None) -> str | None:
    if endpoint.requires_entity:
        if not entity:
            return None
        query = parse.urlencode({"company": entity})
        return f"{BASE_URL}{endpoint.path}?{query}"
    return f"{BASE_URL}{endpoint.path}"


def summarize_record(
    source_id: str,
    record: dict[str, Any],
    match_reasons: list[str],
    distance_km: float | None,
) -> dict[str, Any]:
    location = extract_coords(record)
    summary: dict[str, Any] = {
        "source": source_id,
        "title": extract_title(record),
        "timestamp": extract_timestamp(record),
        "matchReasons": match_reasons,
    }
    record_country = record.get("country")
    if isinstance(record_country, str):
        summary["country"] = record_country
    link = extract_link(record)
    if link:
        summary["link"] = link
    if location:
        summary["location"] = {"latitude": location[0], "longitude": location[1]}
    if distance_km is not None:
        summary["distanceKm"] = round(distance_km, 1)
    return summary


def fetch_source(
    endpoint: EndpointSpec,
    country: str,
    keywords: list[str],
    center: tuple[float, float] | None,
    radius_km: float,
    entity: str | None,
    limit_per_source: int,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    url = build_endpoint_url(endpoint, entity)
    if url is None:
        return {
            "id": endpoint.source_id,
            "description": endpoint.description,
            "status": "skipped",
            "note": "Entity-dependent source skipped because no entity was provided.",
        }, []

    payload, status = http_get_json(url)
    source_summary: dict[str, Any] = {
        "id": endpoint.source_id,
        "description": endpoint.description,
        "path": endpoint.path,
        **status,
    }
    if payload is None:
        if status["status"] == "restricted":
            source_summary["note"] = "Upstream feed is auth-restricted from this environment."
        return source_summary, []

    records = extract_records(payload, endpoint.response_key)
    matched: list[dict[str, Any]] = []
    for record in records:
        match_reasons, distance_km = build_match_reasons(record, country, keywords, center, radius_km)
        if not match_reasons:
            continue
        if (
            endpoint.source_id in {"earthquakes", "wildfires", "conflict_acled", "conflict_ucdp"}
            and match_reasons == ["country"]
            and distance_km is not None
            and distance_km > radius_km * 1.5
        ):
            continue
        matched.append(summarize_record(endpoint.source_id, record, match_reasons, distance_km))

    matched.sort(key=signal_priority)
    source_summary["totalRecords"] = len(records)
    source_summary["matchedRecords"] = len(matched)
    return source_summary, matched[:limit_per_source]


def build_candidate_claims(project_id: str, country: str, recent_signals: list[dict[str, Any]]) -> list[str]:
    strong_signals = [signal for signal in recent_signals if is_strong_signal(signal)]
    if not recent_signals:
        return [
            f"No strong open World Monitor signals matched `{project_id}`. Treat this as a scheduled-refresh project unless the operator overrides it."
        ]
    if not strong_signals:
        return [
            f"Only country-level narrative context matched `{project_id}`. Keep this in `scheduled_only` mode unless the operator explicitly wants a refresh."
        ]

    claims: list[str] = []
    by_source = {signal["source"] for signal in strong_signals}
    if "wildfires" in by_source:
        claims.append(f"Recent wildfire detections may explain visible land-surface change around the tracked {country} story.")
    if "internet_outages" in by_source:
        claims.append(f"Recent infrastructure outages mention {country}; use them as narrative context, not as EO proof.")
    if "conflict_acled" in by_source or "conflict_ucdp" in by_source:
        claims.append(f"Conflict-related signals mention {country}; if the project is location-sensitive, an EO refresh may be timely.")
    if "earthquakes" in by_source:
        claims.append(f"Recent earthquake activity may justify a rapid EO check for visible change or follow-up damage context.")
    if "enrichment_signals" in by_source:
        claims.append(f"Entity-centric signals surfaced supporting narrative links for {country}; use them to explain why the EO run matters now.")
    return claims[:4]


def build_project_hints(recent_signals: list[dict[str, Any]]) -> list[str]:
    strong_signal_count = sum(1 for signal in recent_signals if is_strong_signal(signal))
    if not recent_signals:
        return [
            "No strong context trigger was found in the openly accessible World Monitor feeds.",
            "Use the watchlist refresh policy to decide whether EO should still run on schedule.",
        ]

    hints = [
        f"Matched {len(recent_signals)} recent signals across {len({signal['source'] for signal in recent_signals})} sources.",
    ]
    if strong_signal_count == 0:
        hints.append("All matches were country-level narrative signals; no strong AOI or keyword trigger was found.")
    if any(reason.startswith("geo:") for signal in recent_signals for reason in signal.get("matchReasons", [])):
        hints.append("At least one signal matched by geographic proximity to the tracked AOI.")
    if any(reason == "country" for signal in recent_signals for reason in signal.get("matchReasons", [])):
        hints.append("At least one signal matched by country text, which is useful for narrative context but weaker than EO proof.")
    return hints


def build_supporting_links(recent_signals: list[dict[str, Any]]) -> list[str]:
    links: list[str] = []
    for signal in recent_signals:
        link = signal.get("link")
        if isinstance(link, str) and link and link not in links:
            links.append(link)
    return links[:8]


def cmd_fetch(args: argparse.Namespace) -> int:
    bbox = parse_bbox(args.bbox) if args.bbox else None
    center = bbox_center(bbox) if bbox else None
    keywords = args.keyword or []
    entity = args.entity

    per_source: list[dict[str, Any]] = []
    recent_signals: list[dict[str, Any]] = []

    for endpoint in ENDPOINTS:
        source_summary, matched = fetch_source(
            endpoint=endpoint,
            country=args.country,
            keywords=keywords,
            center=center,
            radius_km=args.radius_km,
            entity=entity,
            limit_per_source=args.limit_per_source,
        )
        per_source.append(source_summary)
        recent_signals.extend(matched)

    recent_signals.sort(key=signal_priority)
    recent_signals = recent_signals[: args.max_signals]

    result = {
        "ok": True,
        "project": {
            "projectId": args.project_id,
            "country": args.country,
            "bbox": bbox,
            "keywords": keywords,
            "entity": entity,
            "tags": args.tag or [],
        },
        "fetchedAt": iso_now(),
        "recommendation": context_recommendation(recent_signals),
        "signalSummary": {
            "recentSignals": len(recent_signals),
            "strongSignals": sum(1 for signal in recent_signals if is_strong_signal(signal)),
            "narrativeSignals": sum(1 for signal in recent_signals if not is_strong_signal(signal)),
        },
        "sources": per_source,
        "recentSignals": recent_signals,
        "projectHints": build_project_hints(recent_signals),
        "candidateClaims": build_candidate_claims(args.project_id, args.country, recent_signals),
        "supportingLinks": build_supporting_links(recent_signals),
        "notes": [
            "World Monitor context is a trigger layer. Use the EO tool for visible-change proof.",
            "Some World Monitor feeds may be auth-restricted; partial context is expected and should be reported clearly.",
        ],
    }
    print(json.dumps(result, indent=2))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Fetch TruthClaw context from World Monitor")
    subparsers = parser.add_subparsers(dest="command", required=True)

    fetch = subparsers.add_parser("fetch", help="Fetch normalized World Monitor context for one tracked project")
    fetch.add_argument("--project-id", required=True)
    fetch.add_argument("--country", required=True)
    fetch.add_argument("--bbox", help="Optional AOI bbox: west,south,east,north")
    fetch.add_argument("--keyword", action="append", help="Repeatable keyword filter")
    fetch.add_argument("--entity", help="Optional entity for enrichment/signals lookup")
    fetch.add_argument("--tag", action="append", help="Optional SDG or project tags")
    fetch.add_argument("--radius-km", type=float, default=250.0, help="Geo match radius when records expose coordinates")
    fetch.add_argument("--limit-per-source", type=int, default=3, help="Max matched signals to keep per source")
    fetch.add_argument("--max-signals", type=int, default=8, help="Max signals to keep in the merged output")
    fetch.set_defaults(func=cmd_fetch)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
