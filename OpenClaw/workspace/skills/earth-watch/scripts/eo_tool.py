#!/usr/bin/env python3
"""
EARTH WATCH EO TOOL
===================
Stateless Earth observation helper for ShellCorp/OpenClaw skills.

KEY CONCEPTS:
- The EO tool is not a project database and does not decide orchestration.
- The minimum live inputs are: mode, bbox, before/after windows, and out-dir.
- The agent owns memory, scheduling, publishing, and next-action decisions.

USAGE:
- python skills/earth-watch/scripts/eo_tool.py compare --mode vegetation_change --bbox="-60.4,-3.5,-59.8,-2.9" --before-start 2025-01-01 --before-end 2025-03-31 --after-start 2025-04-01 --after-end 2025-06-30 --out-dir tmp/example
- python skills/earth-watch/scripts/eo_tool.py run-project --project-file <file> --out-dir tmp/example
"""

from __future__ import annotations

import argparse
import json
import warnings
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Tuple

warnings.filterwarnings("ignore")

SUPPORTED_MODES = {"vegetation_change", "water_change", "construction_change"}
SCL_CLASSES = {
    0: ("No Data", "#000000"),
    1: ("Saturated", "#ff0000"),
    2: ("Dark/Shadow", "#404040"),
    3: ("Cloud Shadow", "#8B4513"),
    4: ("Vegetation", "#228B22"),
    5: ("Built-up / Soil", "#DAA520"),
    6: ("Water", "#0066CC"),
    7: ("Cloud (Low)", "#C0C0C0"),
    8: ("Cloud (Medium)", "#808080"),
    9: ("Cloud (High)", "#FFFFFF"),
    10: ("Thin Cirrus", "#E0E0FF"),
    11: ("Snow/Ice", "#00FFFF"),
}
USABLE = {4, 5, 6}
CLOUDY = {7, 8, 9, 10}
SHADOW = {2, 3}


def parse_bbox(text: str) -> List[float]:
    parts = [float(value.strip()) for value in text.split(",")]
    if len(parts) != 4:
        raise ValueError("bbox must have 4 comma-separated numbers: west,south,east,north")
    west, south, east, north = parts
    if west >= east or south >= north:
        raise ValueError("bbox must satisfy west < east and south < north")
    return parts


def ensure_artifact_dir(out_dir: str | None, label: str | None, mode: str) -> Path:
    if out_dir:
        base = Path(out_dir)
    else:
        slug = label or f"{mode}-{datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')}"
        base = Path("tmp") / "earth-watch" / slug
    base.mkdir(parents=True, exist_ok=True)
    return base


def load_project(project_file: Path) -> Dict[str, Any]:
    with project_file.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_mode(mode: str) -> None:
    if mode not in SUPPORTED_MODES:
        raise ValueError(f"unsupported mode: {mode}")


def dry_run_result(mode: str, bbox: List[float], before_window: Dict[str, str], after_window: Dict[str, str], artifact_dir: Path, label: str | None) -> Dict[str, Any]:
    selected_images = {
        "before": {"itemId": "S2A_20250212_SAMPLE", "date": "2025-02-12", "usablePct": 93.4, "cloudPct": 2.1, "shadowPct": 0.8, "score": 89.8},
        "after": {"itemId": "S2B_20250618_SAMPLE", "date": "2025-06-18", "usablePct": 89.7, "cloudPct": 3.8, "shadowPct": 1.4, "score": 83.3},
    }
    if mode == "water_change":
        metrics = {
            "meanNdwiBefore": 0.18,
            "meanNdwiAfter": 0.29,
            "deltaNdwi": 0.11,
            "waterCoverageBeforePct": 12.4,
            "waterCoverageAfterPct": 21.6,
            "newWaterPct": 9.2,
        }
        suffix = "ndwi"
    elif mode == "construction_change":
        metrics = {
            "visibleSurfaceChangePct": 9.8,
            "builtSoilBeforePct": 18.2,
            "builtSoilAfterPct": 24.6,
            "builtSoilDeltaPct": 6.4,
        }
        suffix = "delta"
    else:
        metrics = {
            "meanNdviBefore": 0.62,
            "meanNdviAfter": 0.47,
            "deltaNdvi": -0.15,
            "vegetationLossPct": 18.4,
            "vegetationGainPct": 2.3,
        }
        suffix = "ndvi"
    return {
        "ok": True,
        "mode": mode,
        "label": label,
        "bbox": bbox,
        "beforeWindow": before_window,
        "afterWindow": after_window,
        "selectedImages": selected_images,
        "metrics": metrics,
        "quality": {"status": "ok", "confidence": 0.87, "notes": []},
        "artifacts": {
            "beforeRgb": str(artifact_dir / "before_rgb.png"),
            "afterRgb": str(artifact_dir / "after_rgb.png"),
            "diffFigure": str(artifact_dir / f"{suffix}_diff.png"),
            "reportFigure": str(artifact_dir / "report.png"),
        },
        "executionMode": "dry_run",
        "notes": [
            "Dry-run mode returns deterministic sample data with the same JSON shape as live mode.",
            "The agent should decide publishing and next actions outside this tool.",
        ],
    }


def require_runtime_modules() -> Tuple[Any, Any, Any, Any, Any, Any]:
    try:
        import matplotlib

        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        import numpy as np
        import planetary_computer
        import rasterio
        from pystac_client import Client
        from rasterio.transform import Affine
        from rasterio.warp import transform_bounds
        from rasterio.windows import from_bounds
    except ImportError as exc:
        raise RuntimeError(
            "Missing EO runtime dependencies. Install: "
            "python3 -m pip install pystac-client planetary-computer rasterio matplotlib numpy requests"
        ) from exc
    return Client, planetary_computer, rasterio, plt, np, (transform_bounds, from_bounds, Affine)


def normalize_band(np_module: Any, band: Any, percentile: int = 98) -> Any:
    valid = band[band > 0]
    if valid.size == 0:
        return np_module.zeros_like(band, dtype=float)
    vmin, vmax = np_module.percentile(valid, [2, percentile])
    if vmax <= vmin:
        return np_module.zeros_like(band, dtype=float)
    return np_module.clip((band - vmin) / (vmax - vmin), 0, 1)


def load_band(rasterio_module: Any, transform_bounds_fn: Any, from_bounds_fn: Any, item: Any, band_name: str, bbox: List[float]) -> Tuple[Any, Any]:
    href = item.assets[band_name].href
    with rasterio_module.open(href) as src:
        projected_bbox = transform_bounds_fn("EPSG:4326", src.crs, *bbox)
        window = from_bounds_fn(*projected_bbox, src.transform)
        data = src.read(1, window=window).astype(float)
        transform = src.window_transform(window)
    return data, transform


def assess_image_quality(rasterio_module: Any, transform_bounds_fn: Any, from_bounds_fn: Any, item: Any, bbox: List[float]) -> Dict[str, Any] | None:
    try:
        href = item.assets["SCL"].href
        with rasterio_module.open(href) as src:
            projected_bbox = transform_bounds_fn("EPSG:4326", src.crs, *bbox)
            window = from_bounds_fn(*projected_bbox, src.transform)
            scl = src.read(1, window=window)
    except Exception:
        return None
    total = scl.size
    if total == 0:
        return None
    counts: Dict[int, int] = {}
    for value in SCL_CLASSES:
        counts[value] = int((scl == value).sum())
    usable_pct = 100 * sum(counts.get(v, 0) for v in USABLE) / total
    cloud_pct = 100 * sum(counts.get(v, 0) for v in CLOUDY) / total
    shadow_pct = 100 * sum(counts.get(v, 0) for v in SHADOW) / total
    buildup_pct = 100 * counts.get(5, 0) / total
    water_pct = 100 * counts.get(6, 0) / total
    score = usable_pct - (cloud_pct * 1.5) - (shadow_pct * 0.5)
    return {
        "item": item,
        "itemId": item.id,
        "date": item.datetime.strftime("%Y-%m-%d"),
        "catalogCloudPct": float(item.properties.get("eo:cloud_cover", 0.0)),
        "usablePct": usable_pct,
        "cloudPct": cloud_pct,
        "shadowPct": shadow_pct,
        "builtSoilPct": buildup_pct,
        "waterPct": water_pct,
        "score": score,
    }


def search_best_item(Client: Any, planetary_computer: Any, rasterio_module: Any, transform_bounds_fn: Any, from_bounds_fn: Any, bbox: List[float], start: str, end: str, max_cloud: int) -> Dict[str, Any]:
    catalog = Client.open(
        "https://planetarycomputer.microsoft.com/api/stac/v1",
        modifier=planetary_computer.sign_inplace,
    )
    search = catalog.search(
        collections=["sentinel-2-l2a"],
        bbox=bbox,
        datetime=f"{start}/{end}",
        query={"eo:cloud_cover": {"lt": max_cloud}},
        max_items=10,
    )
    candidates = list(search.items())
    if not candidates:
        raise RuntimeError(f"no_images_found for {start}/{end}")
    scored = []
    for item in candidates:
        quality = assess_image_quality(rasterio_module, transform_bounds_fn, from_bounds_fn, item, bbox)
        if quality is not None:
            scored.append(quality)
    if not scored:
        raise RuntimeError(f"no_usable_images_found for {start}/{end}")
    scored.sort(key=lambda entry: entry["score"], reverse=True)
    return scored[0]


def align_arrays(np_module: Any, *arrays: Any) -> List[Any]:
    height = min(array.shape[0] for array in arrays)
    width = min(array.shape[1] for array in arrays)
    return [array[:height, :width] for array in arrays]


def save_rgb(plt_module: Any, path: Path, rgb: Any) -> None:
    plt_module.imsave(path, rgb)


def save_report_vegetation(plt_module: Any, before_rgb: Any, after_rgb: Any, diff: Any, artifact_dir: Path) -> None:
    fig, axes = plt_module.subplots(1, 3, figsize=(18, 6))
    axes[0].imshow(before_rgb)
    axes[0].set_title("Before RGB")
    axes[0].axis("off")
    axes[1].imshow(after_rgb)
    axes[1].set_title("After RGB")
    axes[1].axis("off")
    image = axes[2].imshow(diff, cmap="RdBu", vmin=-0.5, vmax=0.5)
    axes[2].set_title("NDVI Delta")
    axes[2].axis("off")
    plt_module.colorbar(image, ax=axes[2], fraction=0.046, label="Delta NDVI")
    fig.tight_layout()
    fig.savefig(artifact_dir / "report.png", bbox_inches="tight")
    plt_module.close(fig)

    fig, ax = plt_module.subplots(figsize=(7, 6))
    image = ax.imshow(diff, cmap="RdBu", vmin=-0.5, vmax=0.5)
    ax.set_title("NDVI Delta")
    ax.axis("off")
    plt_module.colorbar(image, ax=ax, fraction=0.046, label="Delta NDVI")
    fig.tight_layout()
    fig.savefig(artifact_dir / "ndvi_diff.png", bbox_inches="tight")
    plt_module.close(fig)


def save_report_water(plt_module: Any, before_rgb: Any, after_rgb: Any, diff: Any, artifact_dir: Path) -> None:
    fig, axes = plt_module.subplots(1, 3, figsize=(18, 6))
    axes[0].imshow(before_rgb)
    axes[0].set_title("Before RGB")
    axes[0].axis("off")
    axes[1].imshow(after_rgb)
    axes[1].set_title("After RGB")
    axes[1].axis("off")
    image = axes[2].imshow(diff, cmap="RdYlBu", vmin=-0.3, vmax=0.3)
    axes[2].set_title("NDWI Delta")
    axes[2].axis("off")
    plt_module.colorbar(image, ax=axes[2], fraction=0.046, label="Delta NDWI")
    fig.tight_layout()
    fig.savefig(artifact_dir / "report.png", bbox_inches="tight")
    plt_module.close(fig)

    fig, ax = plt_module.subplots(figsize=(7, 6))
    image = ax.imshow(diff, cmap="RdYlBu", vmin=-0.3, vmax=0.3)
    ax.set_title("NDWI Delta")
    ax.axis("off")
    plt_module.colorbar(image, ax=ax, fraction=0.046, label="Delta NDWI")
    fig.tight_layout()
    fig.savefig(artifact_dir / "ndwi_diff.png", bbox_inches="tight")
    plt_module.close(fig)


def save_report_construction(plt_module: Any, before_rgb: Any, after_rgb: Any, diff: Any, artifact_dir: Path) -> None:
    fig, axes = plt_module.subplots(1, 3, figsize=(18, 6))
    axes[0].imshow(before_rgb)
    axes[0].set_title("Before RGB")
    axes[0].axis("off")
    axes[1].imshow(after_rgb)
    axes[1].set_title("After RGB")
    axes[1].axis("off")
    image = axes[2].imshow(diff, cmap="magma", vmin=0, vmax=1)
    axes[2].set_title("Visible Delta")
    axes[2].axis("off")
    plt_module.colorbar(image, ax=axes[2], fraction=0.046, label="RGB Change")
    fig.tight_layout()
    fig.savefig(artifact_dir / "report.png", bbox_inches="tight")
    plt_module.close(fig)

    fig, ax = plt_module.subplots(figsize=(7, 6))
    image = ax.imshow(diff, cmap="magma", vmin=0, vmax=1)
    ax.set_title("Visible Delta")
    ax.axis("off")
    plt_module.colorbar(image, ax=ax, fraction=0.046, label="RGB Change")
    fig.tight_layout()
    fig.savefig(artifact_dir / "delta_diff.png", bbox_inches="tight")
    plt_module.close(fig)


def run_live_compare(mode: str, bbox: List[float], before_window: Dict[str, str], after_window: Dict[str, str], artifact_dir: Path, max_cloud: int, label: str | None) -> Dict[str, Any]:
    Client, planetary_computer, rasterio_module, plt_module, np_module, raster_helpers = require_runtime_modules()
    transform_bounds_fn, from_bounds_fn, _ = raster_helpers

    before_quality = search_best_item(
        Client, planetary_computer, rasterio_module, transform_bounds_fn, from_bounds_fn, bbox, before_window["start"], before_window["end"], max_cloud
    )
    after_quality = search_best_item(
        Client, planetary_computer, rasterio_module, transform_bounds_fn, from_bounds_fn, bbox, after_window["start"], after_window["end"], max_cloud
    )
    before_item = before_quality["item"]
    after_item = after_quality["item"]

    before_red, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, before_item, "B04", bbox)
    before_green, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, before_item, "B03", bbox)
    before_blue, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, before_item, "B02", bbox)
    after_red, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, after_item, "B04", bbox)
    after_green, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, after_item, "B03", bbox)
    after_blue, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, after_item, "B02", bbox)

    if mode in {"vegetation_change", "water_change"}:
        before_nir, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, before_item, "B08", bbox)
        after_nir, _ = load_band(rasterio_module, transform_bounds_fn, from_bounds_fn, after_item, "B08", bbox)
        arrays = align_arrays(np_module, before_red, before_green, before_blue, after_red, after_green, after_blue, before_nir, after_nir)
        before_red, before_green, before_blue, after_red, after_green, after_blue, before_nir, after_nir = arrays
    else:
        arrays = align_arrays(np_module, before_red, before_green, before_blue, after_red, after_green, after_blue)
        before_red, before_green, before_blue, after_red, after_green, after_blue = arrays

    before_rgb = np_module.stack(
        [
            normalize_band(np_module, before_red),
            normalize_band(np_module, before_green),
            normalize_band(np_module, before_blue),
        ],
        axis=-1,
    )
    after_rgb = np_module.stack(
        [
            normalize_band(np_module, after_red),
            normalize_band(np_module, after_green),
            normalize_band(np_module, after_blue),
        ],
        axis=-1,
    )
    save_rgb(plt_module, artifact_dir / "before_rgb.png", before_rgb)
    save_rgb(plt_module, artifact_dir / "after_rgb.png", after_rgb)

    artifacts = {
        "beforeRgb": str(artifact_dir / "before_rgb.png"),
        "afterRgb": str(artifact_dir / "after_rgb.png"),
    }

    if mode == "water_change":
        before_ndwi = (before_green - before_nir) / (before_green + before_nir + 1e-10)
        after_ndwi = (after_green - after_nir) / (after_green + after_nir + 1e-10)
        diff = after_ndwi - before_ndwi
        metrics = {
            "meanNdwiBefore": float(np_module.nanmean(before_ndwi)),
            "meanNdwiAfter": float(np_module.nanmean(after_ndwi)),
            "deltaNdwi": float(np_module.nanmean(diff)),
            "waterCoverageBeforePct": float(100 * np_module.nanmean(before_ndwi > 0.3)),
            "waterCoverageAfterPct": float(100 * np_module.nanmean(after_ndwi > 0.3)),
            "newWaterPct": float(100 * np_module.nanmean(diff > 0.15)),
        }
        save_report_water(plt_module, before_rgb, after_rgb, diff, artifact_dir)
        artifacts["diffFigure"] = str(artifact_dir / "ndwi_diff.png")
    elif mode == "construction_change":
        diff = np_module.mean(np_module.abs(after_rgb - before_rgb), axis=-1)
        metrics = {
            "visibleSurfaceChangePct": float(100 * np_module.nanmean(diff > 0.2)),
            "builtSoilBeforePct": float(before_quality["builtSoilPct"]),
            "builtSoilAfterPct": float(after_quality["builtSoilPct"]),
            "builtSoilDeltaPct": float(after_quality["builtSoilPct"] - before_quality["builtSoilPct"]),
        }
        save_report_construction(plt_module, before_rgb, after_rgb, diff, artifact_dir)
        artifacts["diffFigure"] = str(artifact_dir / "delta_diff.png")
    else:
        before_ndvi = (before_nir - before_red) / (before_nir + before_red + 1e-10)
        after_ndvi = (after_nir - after_red) / (after_nir + after_red + 1e-10)
        diff = after_ndvi - before_ndvi
        metrics = {
            "meanNdviBefore": float(np_module.nanmean(before_ndvi)),
            "meanNdviAfter": float(np_module.nanmean(after_ndvi)),
            "deltaNdvi": float(np_module.nanmean(diff)),
            "vegetationLossPct": float(100 * np_module.nanmean(diff < -0.15)),
            "vegetationGainPct": float(100 * np_module.nanmean(diff > 0.15)),
        }
        save_report_vegetation(plt_module, before_rgb, after_rgb, diff, artifact_dir)
        artifacts["diffFigure"] = str(artifact_dir / "ndvi_diff.png")

    artifacts["reportFigure"] = str(artifact_dir / "report.png")
    quality = {
        "status": "ok",
        "confidence": 0.61 if mode == "construction_change" else 0.87,
        "notes": ["Construction mode is a visual-delta heuristic, not a building-count model."] if mode == "construction_change" else [],
        "beforeScore": float(before_quality["score"]),
        "afterScore": float(after_quality["score"]),
    }
    selected_images = {
        "before": {
            "itemId": before_quality["itemId"],
            "date": before_quality["date"],
            "usablePct": float(before_quality["usablePct"]),
            "cloudPct": float(before_quality["cloudPct"]),
            "shadowPct": float(before_quality["shadowPct"]),
            "score": float(before_quality["score"]),
        },
        "after": {
            "itemId": after_quality["itemId"],
            "date": after_quality["date"],
            "usablePct": float(after_quality["usablePct"]),
            "cloudPct": float(after_quality["cloudPct"]),
            "shadowPct": float(after_quality["shadowPct"]),
            "score": float(after_quality["score"]),
        },
    }
    return {
        "ok": True,
        "mode": mode,
        "label": label,
        "bbox": bbox,
        "beforeWindow": before_window,
        "afterWindow": after_window,
        "selectedImages": selected_images,
        "metrics": metrics,
        "quality": quality,
        "artifacts": artifacts,
        "executionMode": "live",
        "notes": [
            "This output is stateless. Persist project memory and publish decisions outside the tool.",
        ],
    }


def compare_from_args(args: argparse.Namespace) -> Dict[str, Any]:
    validate_mode(args.mode)
    bbox = parse_bbox(args.bbox)
    before_window = {"start": args.before_start, "end": args.before_end}
    after_window = {"start": args.after_start, "end": args.after_end}
    artifact_dir = ensure_artifact_dir(args.out_dir, args.label, args.mode)
    if args.dry_run:
        return dry_run_result(args.mode, bbox, before_window, after_window, artifact_dir, args.label)
    return run_live_compare(args.mode, bbox, before_window, after_window, artifact_dir, args.max_cloud, args.label)


def validate_project(project: Dict[str, Any]) -> List[str]:
    errors: List[str] = []
    required = ["analysisMode", "aoi", "beforeWindow", "afterWindow"]
    for key in required:
        if key not in project:
            errors.append(f"missing_required_field:{key}")
    aoi = project.get("aoi", {})
    if aoi.get("type") != "bbox":
        errors.append("unsupported_aoi_type:only_bbox_supported_in_mvp")
    if project.get("analysisMode") not in SUPPORTED_MODES:
        errors.append("unsupported_analysis_mode")
    return errors


def compare_from_project(project: Dict[str, Any], out_dir: str | None, dry_run: bool, max_cloud: int) -> Dict[str, Any]:
    errors = validate_project(project)
    if errors:
        return {"ok": False, "errors": errors}
    namespace = argparse.Namespace(
        mode=project["analysisMode"],
        bbox=",".join(str(value) for value in project["aoi"]["bbox"]),
        before_start=project["beforeWindow"]["start"],
        before_end=project["beforeWindow"]["end"],
        after_start=project["afterWindow"]["start"],
        after_end=project["afterWindow"]["end"],
        out_dir=out_dir,
        dry_run=dry_run,
        max_cloud=max_cloud,
        label=project.get("projectId") or project.get("title"),
    )
    result = compare_from_args(namespace)
    if "projectId" in project:
        result["projectId"] = project["projectId"]
    return result


def cmd_compare(args: argparse.Namespace) -> int:
    try:
        result = compare_from_args(args)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, indent=2))
        return 1
    print(json.dumps(result, indent=2))
    return 0 if result.get("ok") else 1


def cmd_run_project(args: argparse.Namespace) -> int:
    try:
        project = load_project(Path(args.project_file))
        result = compare_from_project(project, args.out_dir, args.dry_run, args.max_cloud)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, indent=2))
        return 1
    print(json.dumps(result, indent=2))
    return 0 if result.get("ok") else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Earth Watch EO tool")
    subparsers = parser.add_subparsers(dest="command", required=True)

    compare = subparsers.add_parser("compare", help="Run EO comparison with direct inputs")
    compare.add_argument("--mode", required=True, choices=sorted(SUPPORTED_MODES))
    compare.add_argument("--bbox", required=True, help="west,south,east,north")
    compare.add_argument("--before-start", required=True)
    compare.add_argument("--before-end", required=True)
    compare.add_argument("--after-start", required=True)
    compare.add_argument("--after-end", required=True)
    compare.add_argument("--out-dir", help="Artifact output directory")
    compare.add_argument("--label", help="Optional label for output folder naming")
    compare.add_argument("--max-cloud", type=int, default=25, help="Catalog cloud threshold for image search")
    compare.add_argument("--dry-run", action="store_true", help="Return deterministic sample output")
    compare.set_defaults(func=cmd_compare)

    run_project = subparsers.add_parser("run-project", help="Compatibility wrapper: read a project file and forward the minimum EO inputs")
    run_project.add_argument("--project-file", required=True, help="Path to tracked project JSON")
    run_project.add_argument("--out-dir", help="Artifact output directory")
    run_project.add_argument("--max-cloud", type=int, default=25, help="Catalog cloud threshold for image search")
    run_project.add_argument("--dry-run", action="store_true", help="Return deterministic sample output")
    run_project.set_defaults(func=cmd_run_project)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
