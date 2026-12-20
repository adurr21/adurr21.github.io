#!/usr/bin/env python3
"""Strip location and camera metadata from photos before you add them to the site,
and shrink them to a web-friendly size.

Usage:  python3 tools/clean_photos.py ~/Pictures/trip-photos public/galleries/blue-ridge
Needs Pillow:  python3 -m pip install Pillow
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

MAX_SIDE = 2000
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}

def main(src, dest):
    src, dest = Path(src).expanduser(), Path(dest)
    dest.mkdir(parents=True, exist_ok=True)
    for f in sorted(src.iterdir()):
        if f.suffix.lower() not in EXTS:
            continue
        with Image.open(f) as im:
            im = ImageOps.exif_transpose(im)  # keep the right rotation before metadata is dropped
            im.thumbnail((MAX_SIDE, MAX_SIDE))
            clean = Image.new(im.mode, im.size)  # fresh image: no EXIF, GPS or XMP carried over
            clean.putdata(list(im.getdata()))
            if clean.mode not in ("RGB", "L"):
                clean = clean.convert("RGB")
            out = dest / (f.stem.lower().replace(" ", "-") + ".jpg")
            clean.save(out, "JPEG", quality=85, optimize=True)
            print("cleaned", out)

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
