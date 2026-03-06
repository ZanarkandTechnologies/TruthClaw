#!/usr/bin/env python3
"""
OVERPASS OSM CONTEXT CLI
========================
Fetches OSM structure context for a TruthClaw AOI.

KEY CONCEPTS:
- This CLI summarizes mapped roads, buildings, and land use inside an AOI.
- It is structure context for interpreting EO results, not EO proof itself.
- Output stays machine-readable for agent consumption.

USAGE:
- python3 skills/overpass-osm-context/scripts/osm_context_cli.py summarize --bbox "36.96,28.05,37.08,28.16"

MEMORY REFERENCES:
- MEM-0143
"""

from __future__ import annotations

import argparse
import json
from collections import Counter
from typing import Any
from urllib import parse, request

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
HEADERS = {
    "Accept": "application/json",
    "User-Agent": "TruthClaw-OverpassContext/1.0",
}


def parse_bbox(text: str) -> tuple[float, float, float, float]:
    west, south, east, north = [float(value.strip()) for value in text.split(",")]
    if west >= east or south >= north:
        raise ValueError("bbox must satisfy west < east and south < north")
    return west, south, east, north


def build_query(bbox: tuple[float, float, float, float]) -> str:
    west, south, east, north = bbox
    south_west_north_east = f"{south},{west},{north},{east}"
    return f"""
[out:json][timeout:25];
(
  way["building"]({south_west_north_east});
  way["highway"]({south_west_north_east});
  way["landuse"]({south_west_north_east});
  relation["landuse"]({south_west_north_east});
);
out tags;
"""


def http_post_json(query: str) -> Any:
    data = parse.urlencode({"data": query}).encode("utf-8")
    req = request.Request(OVERPASS_URL, data=data, headers=HEADERS)
    with request.urlopen(req, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def summarize_elements(elements: list[dict[str, Any]]) -> dict[str, Any]:
    building_count = 0
    highway_counter: Counter[str] = Counter()
    landuse_counter: Counter[str] = Counter()
    for element in elements:
        tags = element.get("tags", {})
        if not isinstance(tags, dict):
            continue
        if "building" in tags:
            building_count += 1
        highway = tags.get("highway")
        if isinstance(highway, str):
            highway_counter[highway] += 1
        landuse = tags.get("landuse")
        if isinstance(landuse, str):
            landuse_counter[landuse] += 1
    return {
        "buildingWays": building_count,
        "topHighwayTypes": highway_counter.most_common(5),
        "topLanduseTypes": landuse_counter.most_common(5),
    }


def cmd_summarize(args: argparse.Namespace) -> int:
    bbox = parse_bbox(args.bbox)
    payload = http_post_json(build_query(bbox))
    elements = payload.get("elements", [])
    print(
        json.dumps(
            {
                "ok": True,
                "bbox": list(bbox),
                "elementCount": len(elements),
                "summary": summarize_elements(elements),
            },
            indent=2,
        )
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="TruthClaw Overpass OSM context")
    subparsers = parser.add_subparsers(dest="command", required=True)

    summarize = subparsers.add_parser("summarize", help="Summarize OSM context inside a bbox")
    summarize.add_argument("--bbox", required=True, help="west,south,east,north")
    summarize.set_defaults(func=cmd_summarize)
    return parser


def main() -> int:
    parser = build_parser()
    try:
        args = parser.parse_args()
        return args.func(args)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, indent=2))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
