#!/usr/bin/env python3
"""Conservatively recompress existing WebP assets in koki-e/public.

No files are removed, renamed, resized, or converted to another format.
Animated WebP files and tiny files are skipped. Alpha is checked pixel-for-pixel.
"""
from pathlib import Path
from PIL import Image, ImageChops
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
REPORT = ROOT / "WEBP_OPTIMIZATION_REPORT.md"
MIN_BYTES = 80 * 1024
MIN_SAVING_RATIO = 0.02


def has_alpha(image: Image.Image) -> bool:
    return "A" in image.getbands() or "transparency" in image.info


def alpha_is_identical(before: Image.Image, after: Image.Image) -> bool:
    a = before.convert("RGBA").getchannel("A")
    b = after.convert("RGBA").getchannel("A")
    return ImageChops.difference(a, b).getbbox() is None


def mib(value: int) -> str:
    return f"{value / (1024 * 1024):.2f} MiB"


def main() -> None:
    if not PUBLIC.is_dir():
        raise SystemExit("public/ directory is missing; refusing to continue")
    if "koki-e" not in str(ROOT).lower():
        raise SystemExit("Repository safety check failed; refusing to modify files")

    files = sorted(p for p in PUBLIC.rglob("*") if p.is_file() and p.suffix.lower() == ".webp")
    total_before = sum(p.stat().st_size for p in files)
    changed = []
    skipped = []
    errors = []

    for path in files:
        original_bytes = path.stat().st_size
        try:
            with Image.open(path) as im:
                frames = getattr(im, "n_frames", 1)
                if frames != 1:
                    skipped.append((path.relative_to(ROOT).as_posix(), "animated"))
                    continue
                width, height = im.size
                alpha = has_alpha(im)
                original = im.copy()
        except Exception as exc:
            errors.append((path.relative_to(ROOT).as_posix(), f"cannot read: {exc}"))
            continue

        if original_bytes < MIN_BYTES:
            skipped.append((path.relative_to(ROOT).as_posix(), "under 80 KiB"))
            continue

        if alpha:
            quality = 90
        elif "assets/aistudio/" in path.as_posix() or max(width, height) >= 1800 or original_bytes >= 1_200_000:
            quality = 85
        else:
            quality = 88

        temp_path = path.with_name(path.stem + ".optimized.tmp.webp")
        try:
            command = [
                "cwebp", "-quiet", "-mt", "-m", "6",
                "-q", str(quality), "-sharp_yuv", "-metadata", "icc",
            ]
            if alpha:
                command += ["-alpha_q", "100", "-exact"]
            command += [str(path), "-o", str(temp_path)]
            subprocess.run(command, check=True, capture_output=True, text=True)

            with Image.open(temp_path) as test:
                test.load()
                if test.size != (width, height):
                    raise ValueError(f"dimension changed from {width}x{height} to {test.width}x{test.height}")
                if alpha and not alpha_is_identical(original, test):
                    raise ValueError("alpha channel changed; original kept")

            optimized_bytes = temp_path.stat().st_size
            saving = original_bytes - optimized_bytes
            if saving <= 0 or saving / original_bytes < MIN_SAVING_RATIO:
                skipped.append((path.relative_to(ROOT).as_posix(), "less than 2% saving"))
                temp_path.unlink(missing_ok=True)
                continue

            temp_path.replace(path)
            changed.append((
                path.relative_to(ROOT).as_posix(),
                original_bytes,
                optimized_bytes,
                quality,
                "yes" if alpha else "no",
                width,
                height,
            ))
        except Exception as exc:
            temp_path.unlink(missing_ok=True)
            errors.append((path.relative_to(ROOT).as_posix(), str(exc)))

    total_after = sum(p.stat().st_size for p in files)
    reduction = (total_before - total_after) / total_before * 100 if total_before else 0

    lines = [
        "# WebP optimization report",
        "",
        "Repository: dev-py786/koki-e only",
        "Scope: existing public/**/*.webp files",
        "",
        "No image was removed, renamed, resized, or converted to another format.",
        "Images under 80 KiB and animated WebP files were skipped.",
        "Images were kept at original dimensions. Transparent images were only accepted when their alpha channel matched pixel-for-pixel.",
        "",
        "## Summary",
        "",
        f"- WebP files found: {len(files)}",
        f"- Recompressed and replaced: {len(changed)}",
        f"- Kept unchanged: {len(skipped)}",
        f"- Errors / rejected conversions: {len(errors)}",
        f"- Total before: {mib(total_before)}",
        f"- Total after: {mib(total_after)}",
        f"- Space saved: {mib(total_before - total_after)} ({reduction:.1f}%)",
        "",
        "## Recompressed files",
        "",
        "| File | Before | After | Quality | Alpha | Dimensions |",
        "|---|---:|---:|---:|---|---:|",
    ]
    for name, before, after, quality, alpha, width, height in changed:
        lines.append(f"| {name} | {mib(before)} | {mib(after)} | {quality} | {alpha} | {width}x{height} |")

    lines += ["", "## Unchanged files", ""]
    lines += [f"- {name} — {reason}" for name, reason in skipped] or ["- None"]
    lines += ["", "## Errors / rejected conversions", ""]
    lines += [f"- {name} — {reason}" for name, reason in errors] or ["- None"]
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print("\n".join(lines[:22]))
    print(f"FULL_REPORT={REPORT}")
    if errors:
        print(f"WARNING: {len(errors)} image(s) were left unchanged due to validation or encoding errors.")


if __name__ == "__main__":
    main()

# Version marker: workflow-triggered optimizer is ready to run on main.

# Rerun marker: persist the verified 170-image optimization on the latest main revision.
