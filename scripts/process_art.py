#!/usr/bin/env python3
"""Turn the raw cutouts into final web assets: trimmed, graded, resized, WebP."""
from PIL import Image, ImageEnhance, ImageFilter
import os, glob

SRC = "/tmp/cut"
OUT = "/workspace/brand-burger/public/assets/art"
os.makedirs(OUT, exist_ok=True)

# slug -> source id
MAP = {
    "hero": ("34407501", 1500),
    "item-classic": ("18713424", 900),
    "item-double": ("34407501", 900),
    "item-cheese": ("21820165", 900),
    "item-bacon": ("18713429", 900),
    "item-spicy": ("12325287", 900),
    "item-special": ("13305002", 900),
    "side-fries": ("8880735", 800),
    "side-rings": ("25390056", 800),
    "drink-shake": ("17321326", 800),
    "piece-chili": ("9841263", 420),
}

def grade(im):
    """warm the highlights a touch, deepen the shadows, small sharpen"""
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b))
    rgb = ImageEnhance.Color(rgb).enhance(1.08)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=2, percent=55, threshold=3))
    r, g, b = rgb.split()
    return Image.merge("RGBA", (r, g, b, a))

def trim(im, pad_frac=0.02):
    bb = im.getbbox()
    if bb:
        im = im.crop(bb)
    w, h = im.size
    pad = int(max(w, h) * pad_frac)
    canvas = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad), im)
    return canvas

made = []
for slug, (src, size) in MAP.items():
    p = os.path.join(SRC, src + ".png")
    im = Image.open(p).convert("RGBA")
    im = trim(grade(im))
    im.thumbnail((size, size), Image.LANCZOS)
    dst = os.path.join(OUT, slug + ".webp")
    im.save(dst, "WEBP", quality=86, method=6)
    made.append((slug, im.size, os.path.getsize(dst) // 1024))

# fries: cut a couple of loose fries + one onion ring out of the group shots
def crop_piece(src, box, name, size):
    im = Image.open(os.path.join(SRC, src + ".png")).convert("RGBA").crop(box)
    im = trim(im)
    im.thumbnail((size, size), Image.LANCZOS)
    dst = os.path.join(OUT, name + ".webp")
    im.save(dst, "WEBP", quality=88, method=6)
    made.append((name, im.size, os.path.getsize(dst) // 1024))

# one ring out of the onion-ring plate (coords are on the 1200x~1800 cutout)
rings = Image.open(os.path.join(SRC, "25390056.png"))
w, h = rings.size
crop_piece("25390056", (int(w * 0.42), int(h * 0.10), int(w * 0.92), int(h * 0.46)), "piece-ring", 380)
fries = Image.open(os.path.join(SRC, "8880735.png"))
w, h = fries.size
crop_piece("8880735", (int(w * 0.30), int(h * 0.05), int(w * 0.72), int(h * 0.40)), "piece-fries", 320)

# brand story photo: keep the photo, just grade it hard (used with a CSS mask)
story = Image.open("/tmp/src/33920157.jpg").convert("RGB")
story.thumbnail((1400, 1400), Image.LANCZOS)
story = ImageEnhance.Color(story).enhance(0.92)
story = ImageEnhance.Brightness(story).enhance(0.82)
story = ImageEnhance.Contrast(story).enhance(1.12)
dst = os.path.join(OUT, "story-grill.webp")
story.save(dst, "WEBP", quality=80, method=6)
made.append(("story-grill", story.size, os.path.getsize(dst) // 1024))

# tiny LQIP blur for the hero (inline data-uri)
hero = Image.open(os.path.join(OUT, "hero.webp")).convert("RGBA")
small = hero.copy(); small.thumbnail((24, 24))
small.save("/tmp/hero-lqip.webp", "WEBP", quality=40)

for m in made:
    print(m)
print("total KB", sum(m[2] for m in made))
