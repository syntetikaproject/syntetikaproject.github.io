"""
Generate thumbnails for artwork images.

Usage:
    python tools/generate-thumbnails.py

Requirements:
    pip install Pillow

This script scans images/artworks/ and creates optimized thumbnails in
images/artworks/thumbs/. Existing thumbnails are skipped unless the source
image is newer.
"""

from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("Pillow is required. Install with: pip install Pillow")
    raise SystemExit(1)


ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "images" / "artworks"
OUTPUT_DIR = SOURCE_DIR / "thumbs"

# Skip images that already look like thumbnails.
SKIP_SUFFIXES = ("-thumb", "-small", "-thumbnail")
SUPPORTED = (".jpg", ".jpeg", ".png", ".webp")
MAX_WIDTH = 800
QUALITY = 85


def should_process(path: Path) -> bool:
    if path.suffix.lower() not in SUPPORTED:
        return False
    if any(path.stem.endswith(suffix) for suffix in SKIP_SUFFIXES):
        return False
    return True


def generate_thumbnail(source: Path, output: Path) -> None:
    with Image.open(source) as img:
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")

        width, height = img.size
        if width > MAX_WIDTH:
            ratio = MAX_WIDTH / width
            new_size = (MAX_WIDTH, int(height * ratio))
            img = img.resize(new_size, Image.LANCZOS)

        output.parent.mkdir(parents=True, exist_ok=True)
        img.save(output, "JPEG", quality=QUALITY, optimize=True)
        print(f"Generated: {output.relative_to(ROOT)}")


def main():
    if not SOURCE_DIR.exists():
        print(f"Source directory not found: {SOURCE_DIR}")
        raise SystemExit(1)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    images = [p for p in SOURCE_DIR.iterdir() if p.is_file() and should_process(p)]

    if not images:
        print(f"No images found in {SOURCE_DIR}")
        return

    generated = 0
    skipped = 0

    for source in images:
        output = OUTPUT_DIR / f"{source.stem}-thumb.jpg"
        if output.exists() and output.stat().st_mtime >= source.stat().st_mtime:
            skipped += 1
            continue
        generate_thumbnail(source, output)
        generated += 1

    print(f"\nDone. Generated: {generated}, Skipped: {skipped}")


if __name__ == "__main__":
    main()
