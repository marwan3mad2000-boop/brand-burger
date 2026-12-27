#!/usr/bin/env python3
"""Generate the GAMR brand art: SVG source -> transparent PNG via headless Chrome.

Everything is drawn by hand in code (no stock imagery): the burger is built from
layered vector shapes with gradients, inner shading, melted cheese drips and a
grain overlay so it reads like a real brand illustration rather than clipart.
"""
import os, subprocess, sys, math, random, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "public/assets/art")
TMP = "/tmp/gamr-svg"
os.makedirs(ART, exist_ok=True)
os.makedirs(TMP, exist_ok=True)

# palette
CHAR = "#17110E"
AMBER = "#F5A83C"
EMBER = "#FF6A2B"
CREAM = "#F7EEDF"

def defs(extra=""):
    return f"""
<defs>
  <linearGradient id="bun" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F6C183"/><stop offset=".55" stop-color="#E0A059"/><stop offset="1" stop-color="#B4702C"/>
  </linearGradient>
  <linearGradient id="bunbot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#E8AC66"/><stop offset="1" stop-color="#A9662A"/>
  </linearGradient>
  <linearGradient id="patty" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5A3323"/><stop offset=".45" stop-color="#3A1E13"/><stop offset="1" stop-color="#1E0F09"/>
  </linearGradient>
  <linearGradient id="patty2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6B3E28"/><stop offset=".5" stop-color="#442516"/><stop offset="1" stop-color="#22120B"/>
  </linearGradient>
  <linearGradient id="cheese" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFD063"/><stop offset=".5" stop-color="#F7B733"/><stop offset="1" stop-color="#D9861A"/>
  </linearGradient>
  <linearGradient id="lettuce" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9BCB4E"/><stop offset=".6" stop-color="#6FA638"/><stop offset="1" stop-color="#3F6C22"/>
  </linearGradient>
  <linearGradient id="tomato" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F2603C"/><stop offset=".5" stop-color="#D63B24"/><stop offset="1" stop-color="#8F1F14"/>
  </linearGradient>
  <linearGradient id="chicken" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F0C173"/><stop offset=".5" stop-color="#DBA04D"/><stop offset="1" stop-color="#A86B26"/>
  </linearGradient>
  <linearGradient id="sauce" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#C23A10"/>
  </linearGradient>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="14"/>
  </filter>
  <filter id="soft8" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  {extra}
</defs>"""


def dome(cx, top, w, h):
    """top bun dome path"""
    l, r = cx - w / 2, cx + w / 2
    return (f"M {l} {top+h} C {l} {top+h*0.12} {l+w*0.22} {top} {cx} {top} "
            f"C {r-w*0.22} {top} {r} {top+h*0.12} {r} {top+h} Z")


def slab(cx, y, w, h, wobble=6, seed=1, bottom=True):
    """irregular horizontal slab (patty / lettuce band)"""
    rnd = random.Random(seed)
    l, r = cx - w / 2, cx + w / 2
    steps = 7
    top_pts = [(l + w * i / steps, y + rnd.uniform(-wobble, wobble) * 0.6) for i in range(steps + 1)]
    d = f"M {l:.1f} {y:.1f} "
    for i in range(1, steps + 1):
        x, yy = top_pts[i]
        px, py = top_pts[i - 1]
        d += f"Q {(px+x)/2:.1f} {yy - wobble:.1f} {x:.1f} {yy:.1f} "
    d += f"L {r:.1f} {y+h:.1f} "
    if bottom:
        for i in range(steps, -1, -1):
            x = l + w * i / steps
            d += f"Q {x:.1f} {y+h+rnd.uniform(-wobble,wobble):.1f} {x-w/steps:.1f} {y+h:.1f} "
    d += "Z"
    return d


def sesame(cx, top, w, h, seed=3):
    rnd = random.Random(seed)
    out = []
    for _ in range(16):
        a = rnd.uniform(0.08, 0.92)  # across dome
        x = cx - w / 2 + w * a
        # approximate dome surface y
        dy = (1 - math.sin(a * math.pi)) * h * 0.72
        y = top + h * 0.16 + dy + rnd.uniform(-8, 8)
        rot = rnd.uniform(-40, 40)
        sc = rnd.uniform(0.85, 1.25)
        out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{9*sc:.1f}" ry="{5*sc:.1f}" '
                   f'fill="#FBE7C0" opacity=".92" transform="rotate({rot:.1f} {x:.1f} {y:.1f})"/>')
    return "".join(out)


def cheese_layer(cx, y, w, seed=5, drips=5):
    rnd = random.Random(seed)
    l, r = cx - w / 2, cx + w / 2
    d = f"M {l} {y} Q {cx} {y-16} {r} {y} L {r-6} {y+26} "
    xs = [r - 6 - (w - 12) * i / drips for i in range(1, drips + 1)]
    for i, x in enumerate(xs):
        dl = rnd.uniform(30, 74)
        dw = rnd.uniform(26, 44)
        d += f"Q {x+dw/2:.1f} {y+26+dl*0.55:.1f} {x:.1f} {y+26+dl:.1f} Q {x-dw/2:.1f} {y+26+dl*0.5:.1f} {x-dw:.1f} {y+26} "
    d += "L " + f"{l+6} {y+26} Z"
    return d


def burger_svg(cfg):
    """Full burger, side view. cfg controls layers so menu items differ."""
    cx, W = 500, 1000
    patties = cfg.get("patties", 1)
    patty_fill = cfg.get("patty_fill", "url(#patty)")
    parts = []
    # ground shadow
    parts.append(f'<ellipse cx="{cx}" cy="905" rx="250" ry="34" fill="#000" opacity=".45" filter="url(#soft)"/>')

    y = 850
    # bottom bun
    bw = 430
    parts.append(f'<path d="M {cx-bw/2} {y-72} L {cx+bw/2} {y-72} Q {cx+bw/2} {y} {cx+bw/2-34} {y} '
                 f'L {cx-bw/2+34} {y} Q {cx-bw/2} {y} {cx-bw/2} {y-72} Z" fill="url(#bunbot)"/>')
    parts.append(f'<path d="M {cx-bw/2} {y-72} L {cx+bw/2} {y-72} L {cx+bw/2} {y-60} L {cx-bw/2} {y-60} Z" fill="#8C5321" opacity=".5"/>')
    y -= 74

    # sauce line
    parts.append(f'<path d="{slab(cx, y-6, bw-10, 16, 4, 21)}" fill="url(#sauce)" opacity=".95"/>')
    y -= 18

    if cfg.get("lettuce", True):
        parts.append(f'<path d="{slab(cx, y-34, bw+56, 44, 14, 11)}" fill="url(#lettuce)"/>')
        parts.append(f'<path d="{slab(cx, y-26, bw+30, 22, 10, 12)}" fill="#B7DA6B" opacity=".45"/>')
        y -= 40

    if cfg.get("tomato", True):
        for i, tx in enumerate([cx - 118, cx + 6, cx + 126]):
            parts.append(f'<ellipse cx="{tx}" cy="{y-10}" rx="72" ry="17" fill="url(#tomato)"/>')
            parts.append(f'<ellipse cx="{tx}" cy="{y-13}" rx="52" ry="9" fill="#FF8B6B" opacity=".35"/>')
        y -= 26

    # patties
    for p in range(patties):
        ph = 62
        parts.append(f'<path d="{slab(cx, y-ph, bw+18, ph, 7, 30+p)}" fill="{patty_fill}"/>')
        # char marks
        for k in range(5):
            mx = cx - bw / 2 + 40 + k * (bw / 5)
            parts.append(f'<rect x="{mx:.0f}" y="{y-ph+10}" width="26" height="9" rx="4" fill="#120805" opacity=".55" transform="rotate(-6 {mx:.0f} {y-ph+14})"/>')
        parts.append(f'<path d="{slab(cx, y-ph+2, bw+4, 12, 3, 40+p)}" fill="#7A4630" opacity=".5"/>')
        y -= ph + 6
        if cfg.get("cheese", True) and p == 0:
            parts.append(f'<path d="{cheese_layer(cx, y-6, bw+34, 5+p)}" fill="url(#cheese)"/>')
            y -= 20
        if cfg.get("onion", False) and p == 0:
            parts.append(f'<ellipse cx="{cx-70}" cy="{y-6}" rx="76" ry="16" fill="none" stroke="#F0C489" stroke-width="13"/>')
            parts.append(f'<ellipse cx="{cx+80}" cy="{y-4}" rx="64" ry="14" fill="none" stroke="#E8B677" stroke-width="11"/>')
            y -= 16
        if cfg.get("bacon", False) and p == 0:
            for b in range(2):
                by = y - 12 - b * 12
                parts.append(f'<path d="M {cx-190} {by} q 60 -18 120 0 q 60 18 120 0 q 40 -10 70 -4 l 0 18 q -34 -6 -70 4 q -60 18 -120 0 q -60 -18 -120 0 Z" fill="#A5341F"/>')
                parts.append(f'<path d="M {cx-186} {by+6} q 60 -14 118 2 q 62 16 118 0 l 0 5 q -58 16 -118 0 q -58 -16 -118 -2 Z" fill="#E9C9A8" opacity=".55"/>')
            y -= 30
        if cfg.get("jalapeno", False) and p == 0:
            for jx, jr in [(cx - 150, -14), (cx + 30, 10), (cx + 165, -8)]:
                parts.append(f'<g transform="rotate({jr} {jx} {y-8})"><ellipse cx="{jx}" cy="{y-8}" rx="34" ry="11" fill="#4E8B2A"/>'
                             f'<ellipse cx="{jx}" cy="{y-10}" rx="26" ry="6" fill="#8FC24E" opacity=".7"/></g>')
            y -= 18
        if cfg.get("mushroom", False) and p == 0:
            for mx in [cx - 120, cx - 10, cx + 110, cx + 190]:
                parts.append(f'<path d="M {mx-42} {y-4} q 42 -46 84 0 q -42 18 -84 0 Z" fill="#D9BFA3"/>')
                parts.append(f'<path d="M {mx-42} {y-4} q 42 -46 84 0" fill="none" stroke="#B08F72" stroke-width="4"/>')
            y -= 22

    # bun top
    th = 150
    top = y - th
    parts.append(f'<path d="{dome(cx, top, bw+26, th)}" fill="url(#bun)"/>')
    parts.append(f'<path d="{dome(cx, top+8, bw-90, th*0.62)}" fill="#FFD9A0" opacity=".28"/>')
    parts.append(f'<path d="M {cx-bw/2-13} {y-6} L {cx+bw/2+13} {y-6} L {cx+bw/2+13} {y+6} Q {cx} {y+18} {cx-bw/2-13} {y+6} Z" fill="#8C5321" opacity=".35"/>')
    parts.append(sesame(cx, top, bw - 20, th, 3 + cfg.get("seed", 0)))
    return "".join(parts)


def layer_svgs():
    """Hero burger split into movable layers, all on the same 1000x1000 canvas."""
    cx, W = 500, 1000
    out = {}
    # positions chosen so the stacked result equals burger_svg geometry
    bw = 456
    # layer: bun top
    out["layer-bun-top"] = f'<path d="{dome(cx, 330, bw, 150)}" fill="url(#bun)"/>' \
        f'<path d="{dome(cx, 338, bw-90, 93)}" fill="#FFD9A0" opacity=".28"/>' \
        f'<path d="M {cx-bw/2} 470 L {cx+bw/2} 470 L {cx+bw/2} 482 Q {cx} 496 {cx-bw/2} 482 Z" fill="#8C5321" opacity=".35"/>' \
        + sesame(cx, 330, bw - 20, 150, 4)
    # layer: lettuce
    out["layer-lettuce"] = f'<path d="{slab(cx, 470, bw+56, 46, 14, 11)}" fill="url(#lettuce)"/>' \
        f'<path d="{slab(cx, 478, bw+30, 24, 10, 12)}" fill="#B7DA6B" opacity=".45"/>'
    # layer: tomato
    out["layer-tomato"] = "".join(
        f'<ellipse cx="{tx}" cy="536" rx="74" ry="18" fill="url(#tomato)"/>'
        f'<ellipse cx="{tx}" cy="532" rx="54" ry="9" fill="#FF8B6B" opacity=".35"/>'
        for tx in [cx - 122, cx + 4, cx + 128])
    # layer: cheese
    out["layer-cheese"] = f'<path d="{cheese_layer(cx, 552, bw+34, 6)}" fill="url(#cheese)"/>'
    # layer: patty
    out["layer-patty"] = f'<path d="{slab(cx, 590, bw+18, 64, 7, 30)}" fill="url(#patty)"/>' + "".join(
        f'<rect x="{cx-bw/2+42+k*(bw/5):.0f}" y="600" width="26" height="9" rx="4" fill="#120805" opacity=".55" transform="rotate(-6 {cx-bw/2+42+k*(bw/5):.0f} 604)"/>' for k in range(5)) \
        + f'<path d="{slab(cx, 592, bw+4, 12, 3, 40)}" fill="#7A4630" opacity=".5"/>'
    # layer: sauce + bottom bun
    out["layer-bottom"] = f'<path d="{slab(cx, 654, bw-10, 18, 4, 21)}" fill="url(#sauce)" opacity=".95"/>' \
        f'<path d="M {cx-bw/2} 700 L {cx+bw/2} 700 Q {cx+bw/2} 780 {cx+bw/2-34} 780 L {cx-bw/2+34} 780 Q {cx-bw/2} 780 {cx-bw/2} 700 Z" fill="url(#bunbot)"/>' \
        f'<path d="M {cx-bw/2} 700 L {cx+bw/2} 700 L {cx+bw/2} 712 L {cx-bw/2} 712 Z" fill="#8C5321" opacity=".5"/>' \
        f'<ellipse cx="{cx}" cy="790" rx="250" ry="30" fill="#000" opacity=".4" filter="url(#soft)"/>'
    return out


# ---------- floating objects ----------
def floating():
    o = {}
    o["obj-seed"] = '<ellipse cx="100" cy="100" rx="52" ry="26" fill="#FBE7C0" transform="rotate(-18 100 100)"/><ellipse cx="84" cy="92" rx="18" ry="8" fill="#FFF6E2" opacity=".8" transform="rotate(-18 84 92)"/>'
    o["obj-chili"] = ('<path d="M 40 118 C 60 60 120 42 166 62 C 132 74 96 96 78 138 Z" fill="#C22B12"/>'
                      '<path d="M 44 118 C 66 70 118 52 158 64" fill="none" stroke="#F0653F" stroke-width="7" opacity=".6"/>'
                      '<path d="M 150 58 q 18 -22 30 -6 q -14 6 -22 14 Z" fill="#4E8B2A"/>')
    o["obj-tomato"] = ('<circle cx="100" cy="100" r="72" fill="#D63B24"/><circle cx="100" cy="100" r="58" fill="#E85B3C"/>'
                       '<circle cx="100" cy="100" r="42" fill="#F47A5B" opacity=".7"/>'
                       '<path d="M 100 30 L 100 170 M 30 100 L 170 100 M 50 50 L 150 150 M 150 50 L 50 150" stroke="#B32A1B" stroke-width="3" opacity=".5"/>')
    o["obj-cheese"] = ('<path d="M 30 150 L 100 34 L 176 150 Z" fill="url(#cheese)"/>'
                       '<circle cx="92" cy="120" r="10" fill="#C98A1B" opacity=".55"/><circle cx="122" cy="132" r="7" fill="#C98A1B" opacity=".55"/>'
                       '<path d="M 30 150 L 176 150 L 168 162 L 38 162 Z" fill="#B7701A"/>')
    o["obj-ring"] = ('<circle cx="100" cy="100" r="72" fill="none" stroke="#E8B677" stroke-width="26"/>'
                     '<circle cx="100" cy="100" r="72" fill="none" stroke="#F7D9AE" stroke-width="9" opacity=".7"/>')
    o["obj-star"] = ('<path d="M 100 22 L 122 78 L 182 84 L 137 122 L 151 180 L 100 148 L 49 180 L 63 122 L 18 84 L 78 78 Z" fill="#F5A83C"/>'
                     '<path d="M 100 46 L 114 82 L 152 86 L 122 110 L 131 146 L 100 126 L 69 146 L 78 110 L 48 86 L 86 82 Z" fill="#FFC978" opacity=".6"/>')
    o["obj-flame"] = ('<path d="M 100 20 C 150 70 168 96 168 124 C 168 164 138 186 100 186 C 62 186 32 164 32 124 C 32 96 52 74 74 48 C 78 82 92 92 100 96 C 104 74 100 46 100 20 Z" fill="#FF6A2B"/>'
                      '<path d="M 100 92 C 124 116 132 128 132 142 C 132 162 118 172 100 172 C 82 172 68 162 68 142 C 68 128 78 116 100 92 Z" fill="#FFD063"/>')
    o["obj-fork"] = ('<g fill="#F7EEDF"><rect x="92" y="60" width="16" height="130" rx="8"/>'
                     '<rect x="62" y="18" width="12" height="52" rx="6"/><rect x="94" y="12" width="12" height="58" rx="6"/><rect x="126" y="18" width="12" height="52" rx="6"/>'
                     '<path d="M 58 60 q 42 26 84 0 l 0 18 q -42 22 -84 0 Z"/></g>')
    o["obj-sauce"] = ('<path d="M 100 24 C 118 60 140 66 150 92 C 168 132 142 176 100 176 C 58 176 32 132 50 92 C 60 66 82 60 100 24 Z" fill="url(#sauce)"/>'
                      '<path d="M 84 96 q 16 -16 32 0" stroke="#FFB07A" stroke-width="8" fill="none" opacity=".7"/>')
    o["obj-onion-slice"] = ('<path d="M 30 100 a 70 70 0 0 0 140 0 Z" fill="#EFD3B0"/>'
                            '<path d="M 44 100 a 56 56 0 0 0 112 0 Z" fill="#E0BC92"/>'
                            '<path d="M 58 100 a 42 42 0 0 0 84 0 Z" fill="#EFD3B0"/>')
    return o


def write(name, body, w=1000, h=1000, extra_defs=""):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
           f'{defs(extra_defs)}<g>{body}</g>'
           f'<rect width="{w}" height="{h}" filter="url(#grain)" opacity=".05" style="mix-blend-mode:overlay"/></svg>')
    path = os.path.join(TMP, name + ".svg")
    open(path, "w").write(svg)
    return path


def render(svgpath, outpng, w, h, scale=2):
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                    "--hide-scrollbars", f"--force-device-scale-factor={scale}",
                    f"--window-size={w},{h}", "--default-background-color=00000000",
                    f"--screenshot={outpng}", "file://" + svgpath],
                   check=True, capture_output=True)


def main():
    jobs = []
    # hero layers
    for name, body in layer_svgs().items():
        jobs.append((write(name, body), os.path.join(ART, name + ".png"), 1000, 1000))
    # floating objects
    for name, body in floating().items():
        jobs.append((write(name, body, 200, 200), os.path.join(ART, name + ".png"), 200, 200))
    # menu items
    menu = {
        "item-classic": dict(patties=1),
        "item-double": dict(patties=2),
        "item-spicy": dict(patties=1, jalapeno=True, seed=2),
        "item-cheese": dict(patties=1, onion=True, seed=5),
        "item-bacon": dict(patties=2, bacon=True, seed=7),
        "item-chicken": dict(patties=1, patty_fill="url(#chicken)", cheese=False, tomato=False, seed=9),
        "item-mushroom": dict(patties=1, mushroom=True, seed=11),
    }
    for name, cfg in menu.items():
        jobs.append((write(name, burger_svg(cfg)), os.path.join(ART, name + ".png"), 1000, 1000))
    for svg, png, w, h in jobs:
        render(svg, png, w, h, 2 if w > 300 else 2)
        print("ok", os.path.basename(png), os.path.getsize(png) // 1024, "KB")


if __name__ == "__main__":
    main()
