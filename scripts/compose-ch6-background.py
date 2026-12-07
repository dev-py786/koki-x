#!/usr/bin/env python3
"""Create a sun-free Chapter 6 background from the original artwork.

The original Chapter 6 image is read from a fixed pre-edit commit so the operation
is reproducible and never progressively blends an already-composed image.
"""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
import subprocess

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BASE_COMMIT = "7c81736d3f18910e94999f693239a0e364b3c3f9"
CH6_PATH = "public/assets/aistudio/_8__3c82e6ba.webp"
CH3_PATH = ROOT / "public/assets/aistudio/_5__46cdd96a.webp"
OUTPUT_PATH = ROOT / CH6_PATH

def main() -> None:
    original_bytes = subprocess.check_output(
        ["git", "show", f"{BASE_COMMIT}:{CH6_PATH}"],
        cwd=ROOT,
    )
    original = Image.open(BytesIO(original_bytes)).convert("RGB")
    donor = Image.open(CH3_PATH).convert("RGB")

    if original.size != donor.size:
        raise RuntimeError(
            f"Background dimensions differ: Chapter 6 {original.size}, "
            f"Chapter 3 {donor.size}"
        )

    width, height = original.size
    mask_values = bytearray(width * height)

    # Replace the sky and huge sun/astrolabe area with the matching dusk-city art
    # from Chapter 3. Blend smoothly into the original Chapter 6 lower skyline.
    blend_start = 580
    blend_end = 760
    row = 0
    for y in range(height):
        if y <= blend_start:
            alpha = 255
        elif y >= blend_end:
            alpha = 0
        else:
            t = (y - blend_start) / (blend_end - blend_start)
            smooth = t * t * (3.0 - 2.0 * t)
            alpha = round((1.0 - smooth) * 255)
        mask_values[row : row + width] = bytes([alpha]) * width
        row += width

    mask = Image.frombytes("L", (width, height), bytes(mask_values))
    composed = Image.composite(donor, original, mask)

    temp = OUTPUT_PATH.with_name(OUTPUT_PATH.stem + ".sunfree.tmp.webp")
    composed.save(temp, "WEBP", quality=90, method=6)
    check = Image.open(temp)
    if check.size != original.size:
        raise RuntimeError("Composed background dimensions unexpectedly changed")
    check.load()
    temp.replace(OUTPUT_PATH)

    print(f"Chapter 6 background updated: {width}x{height}")
    print(f"Output size: {OUTPUT_PATH.stat().st_size} bytes")

if __name__ == "__main__":
    main()
