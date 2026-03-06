#!/usr/bin/env python3
"""
NOMINATIM GEOCODER CLI
======================
Lightweight forward and reverse geocoding for TruthClaw.

KEY CONCEPTS:
- This CLI is a no-key helper for watchlist authoring and AOI refinement.
- Geocoding results are hints, not proof.
- Output stays machine-readable for agent consumption.

USAGE:
- python3 skills/nominatim-geocoder/scripts/geocode_cli.py search --query "The Line, Saudi Arabia"
- python3 skills/nominatim-geocoder/scripts/geocode_cli.py reverse --lat 28.10 --lon 37.02

MEMORY REFERENCES:
- MEM-0143
"""

from __future__ import annotations

import argparse
import json
from typing import Any
from urllib import parse, request

BASE_URL = "https://nominatim.openstreetmap.org"
HEADERS = {
    "Accept": "application/json",
    "User-Agent": "TruthClaw-NominatimGeocoder/1.0",
}


def http_get_json(url: str) -> Any:
    req = request.Request(url, headers=HEADERS)
    with request.urlopen(req, timeout=20) as response:
        return json.loads(response.read().decode("utf-8"))


def build_search_url(query: str, limit: int) -> str:
    params = parse.urlencode(
        {
            "q": query,
            "format": "jsonv2",
            "limit": limit,
            "addressdetails": 1,
        }
    )
    return f"{BASE_URL}/search?{params}"


def build_reverse_url(lat: float, lon: float) -> str:
    params = parse.urlencode(
        {
            "lat": lat,
            "lon": lon,
            "format": "jsonv2",
            "addressdetails": 1,
        }
    )
    return f"{BASE_URL}/reverse?{params}"


def normalize_search_result(result: dict[str, Any]) -> dict[str, Any]:
    return {
        "displayName": result.get("display_name"),
        "latitude": float(result["lat"]),
        "longitude": float(result["lon"]),
        "boundingBox": result.get("boundingbox"),
        "type": result.get("type"),
        "class": result.get("class"),
    }


def cmd_search(args: argparse.Namespace) -> int:
    payload = http_get_json(build_search_url(args.query, args.limit))
    results = [normalize_search_result(item) for item in payload if isinstance(item, dict)]
    print(
        json.dumps(
            {
                "ok": True,
                "query": args.query,
                "results": results,
            },
            indent=2,
        )
    )
    return 0


def cmd_reverse(args: argparse.Namespace) -> int:
    payload = http_get_json(build_reverse_url(args.lat, args.lon))
    print(
        json.dumps(
            {
                "ok": True,
                "latitude": args.lat,
                "longitude": args.lon,
                "displayName": payload.get("display_name"),
                "address": payload.get("address"),
            },
            indent=2,
        )
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="TruthClaw Nominatim geocoder")
    subparsers = parser.add_subparsers(dest="command", required=True)

    search = subparsers.add_parser("search", help="Search by place name")
    search.add_argument("--query", required=True)
    search.add_argument("--limit", type=int, default=5)
    search.set_defaults(func=cmd_search)

    reverse = subparsers.add_parser("reverse", help="Reverse geocode a point")
    reverse.add_argument("--lat", required=True, type=float)
    reverse.add_argument("--lon", required=True, type=float)
    reverse.set_defaults(func=cmd_reverse)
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
