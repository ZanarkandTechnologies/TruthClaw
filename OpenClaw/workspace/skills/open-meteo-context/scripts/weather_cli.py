#!/usr/bin/env python3
"""
OPEN-METEO CONTEXT CLI
======================
Fetches no-key weather context for TruthClaw AOIs.

KEY CONCEPTS:
- This CLI adds weather context around an AOI without relying on World Monitor.
- Weather data is narrative context, not proof of land-use change.
- Output stays machine-readable for agent consumption.

USAGE:
- python3 skills/open-meteo-context/scripts/weather_cli.py history --lat 12.05 --lon 15.05 --start-date 2024-10-15 --end-date 2024-11-15
- python3 skills/open-meteo-context/scripts/weather_cli.py forecast --lat 28.10 --lon 37.02

MEMORY REFERENCES:
- MEM-0143
"""

from __future__ import annotations

import argparse
import json
from statistics import mean
from typing import Any
from urllib import parse, request

ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
HEADERS = {
    "Accept": "application/json",
    "User-Agent": "TruthClaw-OpenMeteoContext/1.0",
}


def http_get_json(url: str) -> Any:
    req = request.Request(url, headers=HEADERS)
    with request.urlopen(req, timeout=20) as response:
        return json.loads(response.read().decode("utf-8"))


def build_history_url(lat: float, lon: float, start_date: str, end_date: str) -> str:
    params = parse.urlencode(
        {
            "latitude": lat,
            "longitude": lon,
            "start_date": start_date,
            "end_date": end_date,
            "daily": "temperature_2m_mean,precipitation_sum,rain_sum,showers_sum,wind_speed_10m_max",
            "timezone": "UTC",
        }
    )
    return f"{ARCHIVE_URL}?{params}"


def build_forecast_url(lat: float, lon: float) -> str:
    params = parse.urlencode(
        {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,precipitation,wind_speed_10m",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum",
            "forecast_days": 3,
            "timezone": "UTC",
        }
    )
    return f"{FORECAST_URL}?{params}"


def to_float_list(values: list[Any] | None) -> list[float]:
    if not values:
        return []
    return [float(value) for value in values if isinstance(value, (int, float))]


def summarize_history(payload: dict[str, Any]) -> dict[str, Any]:
    daily = payload.get("daily", {})
    precipitation = to_float_list(daily.get("precipitation_sum"))
    temperatures = to_float_list(daily.get("temperature_2m_mean"))
    wind = to_float_list(daily.get("wind_speed_10m_max"))
    return {
        "days": len(daily.get("time", [])),
        "totalPrecipitationMm": round(sum(precipitation), 2) if precipitation else 0.0,
        "averageTemperatureC": round(mean(temperatures), 2) if temperatures else None,
        "maxWindSpeedKph": round(max(wind), 2) if wind else None,
    }


def cmd_history(args: argparse.Namespace) -> int:
    payload = http_get_json(build_history_url(args.lat, args.lon, args.start_date, args.end_date))
    print(
        json.dumps(
            {
                "ok": True,
                "mode": "history",
                "latitude": args.lat,
                "longitude": args.lon,
                "startDate": args.start_date,
                "endDate": args.end_date,
                "summary": summarize_history(payload),
                "daily": payload.get("daily"),
            },
            indent=2,
        )
    )
    return 0


def cmd_forecast(args: argparse.Namespace) -> int:
    payload = http_get_json(build_forecast_url(args.lat, args.lon))
    print(
        json.dumps(
            {
                "ok": True,
                "mode": "forecast",
                "latitude": args.lat,
                "longitude": args.lon,
                "current": payload.get("current"),
                "daily": payload.get("daily"),
            },
            indent=2,
        )
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="TruthClaw Open-Meteo context")
    subparsers = parser.add_subparsers(dest="command", required=True)

    history = subparsers.add_parser("history", help="Fetch historical weather context")
    history.add_argument("--lat", required=True, type=float)
    history.add_argument("--lon", required=True, type=float)
    history.add_argument("--start-date", required=True)
    history.add_argument("--end-date", required=True)
    history.set_defaults(func=cmd_history)

    forecast = subparsers.add_parser("forecast", help="Fetch short forecast context")
    forecast.add_argument("--lat", required=True, type=float)
    forecast.add_argument("--lon", required=True, type=float)
    forecast.set_defaults(func=cmd_forecast)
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
