#!/usr/bin/env python3
"""Burn the cattery watermark into the static photographs.

This mirrors `src/lib/watermark.ts`, which stamps photos in the browser on
upload. The static photos in `public/images/cats/` and `public/images/breeds/`
are stamped here instead, from the owner's originals, so the repository ships
images that already carry the mark.

    python3 scripts/watermark-photos.py --source /path/to/originals --set breeds

Originals are matched to the output files by the tables below. Nothing is
resized: the output keeps the original pixel dimensions and is written as WebP
at quality 90.
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BRAND = "Velvet Pixie Cattery"
DOMAIN = "velvetpixiecattery.com"
LINE = f"{BRAND} • {DOMAIN}"

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

TILE_ALPHA = 0.34
TILE_ANGLE = -30
CORNER_PLATE = (18, 16, 14, 118)
GOLD = (198, 167, 122)

# imgur id -> file in public/images/cats/
CAT_PHOTOS = {
    "7EVpx3t": "devon-rex-king-1",
    "Pg7fObc": "devon-rex-king-2",
    "zcpMI9K": "devon-rex-queen-1",
    "q02f72F": "devon-rex-queen-2",
    "ZXtnMi3": "sphynx-king-1-1",
    "TE7TuNV": "sphynx-king-1-2",
    "IC2DFET": "sphynx-king-2-1",
    "vzDjsYn": "sphynx-king-2-2",
    "yhJiHMz": "sphynx-queen-1-1",
    "G635DT0": "sphynx-queen-2-1",
    "5XQz4aT": "sphynx-queen-2-2",
}

# imgur id -> file in public/images/breeds/
BREED_PHOTOS = {
    "l5pslZN": "devon-rex",
    "4ERSZpA": "sphynx",
}

PHOTO_SETS = {
    "cats": (CAT_PHOTOS, "public/images/cats"),
    "breeds": (BREED_PHOTOS, "public/images/breeds"),
}


def clamp(value: float, low: int, high: int) -> int:
    return int(min(high, max(low, value)))


def layout(width: int, height: int) -> dict:
    """Proportional sizes, matching computeWatermarkLayout() in watermark.ts."""
    tile_font = clamp(width * 0.026, 12, 32)
    return {
        "tile_font": tile_font,
        "tile_step": round(tile_font * 8),
        "brand_font": clamp(width * 0.034, 14, 40),
        "domain_font": clamp(width * 0.022, 11, 26),
        "padding": round(width * 0.03),
        "radius": clamp(width * 0.012, 4, 18),
    }


def tile_layer(size: tuple[int, int], sizes: dict) -> Image.Image:
    width, height = size
    radius = math.ceil(math.hypot(width, height) / 2)
    font = ImageFont.truetype(SERIF, sizes["tile_font"])
    canvas = Image.new("RGBA", (radius * 2, radius * 2), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    text_width = draw.textlength(LINE, font=font)
    x_step = max(140, int(text_width + sizes["tile_font"] * 3))
    y_step = max(48, sizes["tile_step"])
    light = (255, 255, 255, round(255 * TILE_ALPHA))
    outline = (20, 18, 16, round(255 * 0.42))
    stroke = max(1, round(sizes["tile_font"] * 0.09))

    for row, y in enumerate(range(-radius, radius, y_step)):
        offset = 0 if row % 2 == 0 else x_step // 2
        for x in range(-radius - x_step, radius + x_step, x_step):
            draw.text(
                (x + offset, y),
                LINE,
                font=font,
                fill=light,
                stroke_width=stroke,
                stroke_fill=outline,
            )

    rotated = canvas.rotate(TILE_ANGLE, resample=Image.BICUBIC, expand=False)
    left = (rotated.width - width) // 2
    top = (rotated.height - height) // 2
    return rotated.crop((left, top, left + width, top + height))


def corner_plate(size: tuple[int, int], sizes: dict) -> Image.Image:
    width, height = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    brand_font = ImageFont.truetype(SERIF, sizes["brand_font"])
    domain_font = ImageFont.truetype(SANS, sizes["domain_font"])

    brand_width = draw.textlength(BRAND, font=brand_font)
    domain_width = draw.textlength(DOMAIN, font=domain_font)
    pad = sizes["padding"]
    gap = round(sizes["domain_font"] * 0.55)
    plate_width = int(max(brand_width, domain_width) + pad * 2)
    plate_height = int(sizes["brand_font"] + sizes["domain_font"] + gap + pad * 2)
    x0 = width - plate_width - pad
    y0 = height - plate_height - pad

    draw.rounded_rectangle(
        (x0, y0, x0 + plate_width, y0 + plate_height),
        radius=sizes["radius"],
        fill=CORNER_PLATE,
        outline=(*GOLD, 170),
        width=max(1, round(width * 0.0025)),
    )
    draw.text((x0 + pad, y0 + pad), BRAND, font=brand_font, fill=(250, 248, 245, 242))
    draw.text(
        (x0 + pad, y0 + pad + sizes["brand_font"] + gap),
        DOMAIN,
        font=domain_font,
        fill=(*GOLD, 235),
    )
    return layer


def stamp(path: Path, destination: Path) -> None:
    image = Image.open(path).convert("RGBA")
    sizes = layout(*image.size)
    marked = Image.alpha_composite(image, tile_layer(image.size, sizes))
    marked = Image.alpha_composite(marked, corner_plate(image.size, sizes))
    marked.convert("RGB").save(destination, "WEBP", quality=90, method=6)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", default="/tmp/imgur", help="directory holding the originals")
    parser.add_argument(
        "--set",
        choices=[*PHOTO_SETS, "all"],
        default="cats",
        help="which photo set to stamp",
    )
    parser.add_argument("--out", help="override the destination directory")
    parser.add_argument("--only", help="stamp a single imgur id")
    args = parser.parse_args()

    source = Path(args.source)
    chosen = list(PHOTO_SETS) if args.set == "all" else [args.set]

    for set_name in chosen:
        photos, default_out = PHOTO_SETS[set_name]
        out = Path(args.out) if args.out else Path(default_out)
        out.mkdir(parents=True, exist_ok=True)

        for key, name in photos.items():
            if args.only and args.only != key:
                continue
            original = next(iter(source.glob(f"{key}.*")), None)
            if original is None:
                raise SystemExit(f"missing original for {key}")
            target = out / f"{name}.webp"
            stamp(original, target)
            print(f"{original.name} -> {target}")


if __name__ == "__main__":
    main()
