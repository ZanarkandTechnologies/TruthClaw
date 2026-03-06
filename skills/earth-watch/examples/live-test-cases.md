# Live Test Cases

Use these commands to prove the EO tool works with real before/after image generation.

## 1. Vegetation Change

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode vegetation_change \
  --bbox="-60.4,-3.5,-59.8,-2.9" \
  --before-start 2025-01-01 \
  --before-end 2025-03-31 \
  --after-start 2025-04-01 \
  --after-end 2025-06-30 \
  --out-dir tmp/earth-watch-tests/brazil-vegetation
```

## 2. Water Change

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode water_change \
  --bbox="14.95,11.95,15.15,12.15" \
  --before-start 2024-05-01 \
  --before-end 2024-06-30 \
  --after-start 2024-10-15 \
  --after-end 2024-11-15 \
  --out-dir tmp/earth-watch-tests/chad-water-small
```

## 3. Construction Change

```bash
python3 skills/earth-watch/scripts/eo_tool.py compare \
  --mode construction_change \
  --bbox="36.96,28.05,37.08,28.16" \
  --before-start 2024-01-01 \
  --before-end 2024-03-31 \
  --after-start 2025-01-01 \
  --after-end 2025-03-31 \
  --out-dir tmp/earth-watch-tests/saudi-construction
```

Expected result for every live case:

- `before_rgb.png`
- `after_rgb.png`
- diff figure
- `report.png`
- JSON output with selected image metadata, metrics, and quality
