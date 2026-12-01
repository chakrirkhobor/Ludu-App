#!/usr/bin/env python3
"""Ludu Adda share-card artwork. Generative image tools were unavailable."""

from __future__ import annotations

import numpy as np
import cairosvg
from PIL import Image, ImageFilter

W_OG, H_OG = 1200, 630
W_BN, H_BN = 1200, 264

ROSE = (0x4A, 0x1C, 0x12)
ROSE_HI = np.array([138, 78, 48], np.float32)
ROSE_LO = np.array([28, 10, 8], np.float32)
WARM = np.array([176, 116, 72], np.float32)


def make_wood(w: int, h: int, seed: int, spot=(0.5, 0.48)) -> Image.Image:
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    warp = np.sin(x * np.pi * 2) * 0.012 + np.sin(x * 22 + 0.6) * 0.003
    yy = y + warp
    g = np.sin(yy * 96) * 0.55 + np.sin(yy * 27 + 1.3) * 0.32 + np.sin(yy * 7.5) * 0.22
    noise = rng.normal(0, 1, (h, w)).astype(np.float32)
    k = 37
    pad = np.pad(noise, ((0, 0), (k, k)), mode="edge")
    c = np.cumsum(pad, axis=1)
    blur = (c[:, 2 * k :] - c[:, : -2 * k]) / (2 * k)
    blur = blur[:, :w]
    blot = rng.normal(0, 1, (max(2, h // 10), max(2, w // 10))).astype(np.float32)
    blot = (blot - blot.min()) / (np.ptp(blot) + 1e-6)
    blot_img = Image.fromarray((blot * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC)
    blot_a = np.asarray(blot_img).astype(np.float32) / 255.0

    dx = x - spot[0]
    dy = (y - spot[1]) * (1.05 if h > 400 else 0.85)
    r = np.sqrt(dx * dx + dy * dy)
    spot_m = np.clip(1 - r / 0.72, 0, 1) ** 1.5
    vig = np.clip(1 - (x - 0.5) ** 2 * 2.4 - (y - 0.5) ** 2 * (2.8 if h > 400 else 1.6), 0, 1)
    vig = np.clip(vig, 0, 1) ** 0.65

    t = np.clip(0.40 + g * 0.14 + blur * 0.06 + (blot_a - 0.5) * 0.28, 0, 1)
    col = ROSE_LO * (1 - t)[..., None] + ROSE_HI * t[..., None]
    lift = (0.22 * spot_m)[..., None]
    col = col * (1 - lift) + WARM * lift
    shade = (0.42 + 0.58 * vig)[..., None]
    col = col * shade
    # a few soft knots away from the spotlight
    knots = [ (0.12, 0.18, 0.07), (0.88, 0.82, 0.06), (0.08, 0.78, 0.05) ]
    for kx, ky, kr in knots:
        nr = np.sqrt((x - kx) ** 2 + ((y - ky) * 1.3) ** 2)
        m = np.clip(1 - nr / kr, 0, 1) ** 2
        col = col * (1 - 0.45 * m)[..., None] + ROSE_LO * (0.45 * m)[..., None]
    return Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), "RGB")


def enamel(gid: str, light: str, mid: str, dark: str) -> str:
    return f'''
    <radialGradient id="{gid}" cx="32%" cy="28%" r="78%">
      <stop offset="0%" stop-color="{light}"/>
      <stop offset="32%" stop-color="{mid}"/>
      <stop offset="100%" stop-color="{dark}"/>
    </radialGradient>'''


DEFS = f'''
  <linearGradient id="brassText" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#FFF3C8"/>
    <stop offset="42%" stop-color="#F0B429"/>
    <stop offset="100%" stop-color="#A56B12"/>
  </linearGradient>
  <linearGradient id="plaque" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#5C2A1C"/>
    <stop offset="55%" stop-color="#3A1610"/>
    <stop offset="100%" stop-color="#24100C"/>
  </linearGradient>
  <linearGradient id="brassTop" x1="0" y1="0" x2="0.2" y2="1">
    <stop offset="0%" stop-color="#FFF6D2"/>
    <stop offset="100%" stop-color="#E2B44C"/>
  </linearGradient>
  <linearGradient id="brassLeft" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#F2D48C"/>
    <stop offset="100%" stop-color="#B07E28"/>
  </linearGradient>
  <linearGradient id="brassRight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#C8923C"/>
    <stop offset="100%" stop-color="#6E4A12"/>
  </linearGradient>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="14"/>
  </filter>
  <filter id="tokShadow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="3.5"/>
  </filter>
  {enamel("gRed", "#FFE8E2", "#E23B2F", "#8E1610")}
  {enamel("gBlue", "#E4ECFF", "#2457D6", "#102868")}
  {enamel("gGreen", "#E5F8EA", "#1E8F4A", "#0C4A26")}
  {enamel("gGold", "#FFF6D4", "#F0B429", "#8A6410")}
'''


def cross(cx, cy, rh, rv, arm, radius, fill, extra="") -> str:
    return f'''
    <g {extra}>
      <rect x="{cx - arm}" y="{cy - rv}" width="{arm * 2}" height="{rv * 2}" rx="{radius}" fill="{fill}"/>
      <rect x="{cx - rh}" y="{cy - arm}" width="{rh * 2}" height="{arm * 2}" rx="{radius}" fill="{fill}"/>
    </g>'''


def grid(x, y, w, h, cols, rows, color="#C4A574", sw=1.6) -> str:
    if w < 8 or h < 8:
        return ""
    parts = [f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="none" stroke="{color}" stroke-width="{sw}"/>']
    for i in range(1, cols):
        xx = x + w * i / cols
        parts.append(f'<line x1="{xx:.1f}" y1="{y:.1f}" x2="{xx:.1f}" y2="{y + h:.1f}" stroke="{color}" stroke-width="{sw}"/>')
    for j in range(1, rows):
        yy = y + h * j / rows
        parts.append(f'<line x1="{x:.1f}" y1="{yy:.1f}" x2="{x + w:.1f}" y2="{yy:.1f}" stroke="{color}" stroke-width="{sw}"/>')
    return "\n".join(parts)


def lane_and_grid(x, y, w, h, along, pale, cols, rows) -> str:
    """along is 'v' or 'h'. Center stripe is the colored home lane."""
    if w < 8 or h < 8:
        return ""
    if along == "v":
        cw = w / 3
        stripe = f'<rect x="{x + cw:.1f}" y="{y:.1f}" width="{cw:.1f}" height="{h:.1f}" fill="{pale}"/>'
        return stripe + grid(x, y, w, h, 3, rows)
    ch = h / 3
    stripe = f'<rect x="{x:.1f}" y="{y + ch:.1f}" width="{w:.1f}" height="{ch:.1f}" fill="{pale}"/>'
    return stripe + grid(x, y, w, h, cols, 3)


def cap(x, y, w, h, color, radius, square="bottom") -> str:
    body = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{radius}" fill="{color}"/>'
    # square the inner edge so it meets the track
    cover = 16
    if square == "bottom":
        fix = f'<rect x="{x:.1f}" y="{y + h - cover:.1f}" width="{w:.1f}" height="{cover}" fill="{color}"/>'
    elif square == "top":
        fix = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{cover}" fill="{color}"/>'
    elif square == "left":
        fix = f'<rect x="{x:.1f}" y="{y:.1f}" width="{cover}" height="{h:.1f}" fill="{color}"/>'
    else:
        fix = f'<rect x="{x + w - cover:.1f}" y="{y:.1f}" width="{cover}" height="{h:.1f}" fill="{color}"/>'
    return body + fix


def yard_pips(cx, cy, spread, r, fill="#F4E7C8") -> str:
    parts = []
    for dx in (-1, 1):
        for dy in (-1, 1):
            parts.append(
                f'<circle cx="{cx + dx * spread:.1f}" cy="{cy + dy * spread:.1f}" r="{r:.1f}" fill="{fill}" opacity="0.92"/>'
            )
    return "\n".join(parts)


def token(cx, cy, r, gid) -> str:
    return f'''
    <g>
      <ellipse cx="{cx + 2:.1f}" cy="{cy + r * 0.78:.1f}" rx="{r * 0.85:.1f}" ry="{r * 0.38:.1f}" fill="#1A0806" opacity="0.40" filter="url(#tokShadow)"/>
      <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#{gid})"/>
      <ellipse cx="{cx - r * 0.32:.1f}" cy="{cy - r * 0.38:.1f}" rx="{r * 0.28:.1f}" ry="{r * 0.16:.1f}" fill="#FFFFFF" opacity="0.72"/>
      <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r - 1.2:.1f}" fill="none" stroke="#2A120C" stroke-width="1.4" opacity="0.28"/>
    </g>'''


def die(x, y, s) -> str:
    """Isometric brass die. Local origin is the left corner of the top face."""
    k = 0.56
    A = (0.0, 0.0)
    B = (s, -k * s)
    C = (2 * s, 0.0)
    D = (s, k * s)
    E = (s, k * s + s)
    F = (0.0, s)
    G = (2 * s, s)

    def pts(*p):
        return " ".join(f"{px:.1f},{py:.1f}" for px, py in p)

    def pip(face, u, v, a, b):
        px = face[0] + a * u[0] + b * v[0]
        py = face[1] + a * u[1] + b * v[1]
        return f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{s * 0.062:.1f}" fill="#3A2410"/>'

    uL = (D[0] - A[0], D[1] - A[1])
    vL = (F[0] - A[0], F[1] - A[1])
    uR = (C[0] - D[0], C[1] - D[1])
    vR = (E[0] - D[0], E[1] - D[1])
    pips = "\n".join(
        [
            # single pip, center of the top diamond
            f'<circle cx="{s:.1f}" cy="0" r="{s * 0.07:.1f}" fill="#3A2410"/>',
            pip(A, uL, vL, 0.36, 0.32),
            pip(A, uL, vL, 0.66, 0.68),
            pip(D, uR, vR, 0.28, 0.26),
            pip(D, uR, vR, 0.50, 0.50),
            pip(D, uR, vR, 0.72, 0.74),
        ]
    )
    return f'''
    <g transform="translate({x:.1f},{y:.1f})">
      <ellipse cx="{s:.1f}" cy="{s + 8:.1f}" rx="{s * 1.05:.1f}" ry="{s * 0.34:.1f}" fill="#1A0806" opacity="0.38"/>
      <polygon points="{pts(A, D, E, F)}" fill="url(#brassLeft)"/>
      <polygon points="{pts(D, C, G, E)}" fill="url(#brassRight)"/>
      <polygon points="{pts(A, B, C, D)}" fill="url(#brassTop)"/>
      {pips}
    </g>'''


def board_svg(cx, cy, rh, rv, arm, cap_h, radius) -> str:
    inset = max(6, arm * 0.1)
    rim = 8
    parts = [
        cross(cx, cy + 10, rh, rv, arm, radius, "#000000", 'opacity="0.45" filter="url(#soft)"'),
        cross(cx, cy, rh + rim, rv + rim, arm + rim, radius + 4, "#2A100C"),
        cross(cx, cy, rh, rv, arm, radius, "#F4E7C8"),
    ]
    # tracks between cap and center square
    # north
    ny0 = cy - rv + inset + cap_h
    ny1 = cy - arm
    parts.append(lane_and_grid(cx - arm, ny0, arm * 2, ny1 - ny0, "v", "#F6D2C8", 3, max(2, int((ny1 - ny0) / 32))))
    # south
    sy0 = cy + arm
    sy1 = cy + rv - inset - cap_h
    parts.append(lane_and_grid(cx - arm, sy0, arm * 2, sy1 - sy0, "v", "#C9E6D2", 3, max(2, int((sy1 - sy0) / 32))))
    # west
    wx0 = cx - rh + inset + cap_h
    wx1 = cx - arm
    parts.append(lane_and_grid(wx0, cy - arm, wx1 - wx0, arm * 2, "h", "#F8E6B4", max(2, int((wx1 - wx0) / 34)), 3))
    # east
    ex0 = cx + arm
    ex1 = cx + rh - inset - cap_h
    parts.append(lane_and_grid(ex0, cy - arm, ex1 - ex0, arm * 2, "h", "#D5DEF6", max(2, int((ex1 - ex0) / 34)), 3))

    aw = arm * 2 - inset * 2
    # caps
    parts.append(cap(cx - arm + inset, cy - rv + inset, aw, cap_h, "#E23B2F", 16, "bottom"))
    parts.append(cap(cx - arm + inset, cy + rv - inset - cap_h, aw, cap_h, "#1E8F4A", 16, "top"))
    parts.append(cap(cx - rh + inset, cy - arm + inset, cap_h, aw, "#F0B429", 16, "right"))
    parts.append(cap(cx + rh - inset - cap_h, cy - arm + inset, cap_h, aw, "#2457D6", 16, "left"))

    # yard pips
    spread = min(18, aw * 0.22)
    pr = max(3.5, arm * 0.07)
    parts.append(yard_pips(cx, cy - rv + inset + cap_h * 0.52, spread, pr))
    parts.append(yard_pips(cx, cy + rv - inset - cap_h * 0.52, spread, pr))
    parts.append(yard_pips(cx - rh + inset + cap_h * 0.52, cy, spread, pr))
    parts.append(yard_pips(cx + rh - inset - cap_h * 0.52, cy, spread, pr))

    # center home, four triangles
    s = arm - 6
    parts.append(
        f'''
        <polygon points="{cx},{cy} {cx - s},{cy - s} {cx + s},{cy - s}" fill="#E23B2F"/>
        <polygon points="{cx},{cy} {cx + s},{cy - s} {cx + s},{cy + s}" fill="#2457D6"/>
        <polygon points="{cx},{cy} {cx + s},{cy + s} {cx - s},{cy + s}" fill="#1E8F4A"/>
        <polygon points="{cx},{cy} {cx - s},{cy + s} {cx - s},{cy - s}" fill="#F0B429"/>
        <circle cx="{cx}" cy="{cy}" r="{arm * 0.16:.1f}" fill="#F4E7C8" stroke="#C4A574" stroke-width="2"/>
        <circle cx="{cx}" cy="{cy}" r="{arm * 0.07:.1f}" fill="#E2B34A"/>
        '''
    )
    return "\n".join(parts)


def token_positions(cx, cy, rh, rv, arm, cap_h, inset):
    return {
        "n": (cx, cy - rv + inset + cap_h * 0.50),
        "s": (cx, cy + rv - inset - cap_h * 0.50),
        "w": (cx - rh + inset + cap_h * 0.50, cy),
        "e": (cx + rh - inset - cap_h * 0.50, cy),
    }


def styled_text(x, y, text, size, family, weight, fill, spacing, anchor, stroke=8) -> str:
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" '
        f'font-family="{family}" font-weight="{weight}" font-size="{size}" '
        f'letter-spacing="{spacing}" fill="{fill}" stroke="#2A0E08" stroke-width="{stroke}" '
        f'paint-order="stroke fill">{text}</text>'
    )


def og_svgs():
    cx, cy = 600, 322
    rh, rv, arm = 530, 246, 74
    cap_h, radius = 68, 26
    inset = 8
    parts = [board_svg(cx, cy, rh, rv, arm, cap_h, radius)]
    pos = token_positions(cx, cy, rh, rv, arm, cap_h, inset)
    tr = 24
    parts.append(token(*pos["n"], tr, "gRed"))
    parts.append(token(*pos["s"], tr, "gGreen"))
    parts.append(token(*pos["w"], tr, "gGold"))
    parts.append(token(*pos["e"], tr, "gBlue"))
    parts.append(die(1018, 478, 42))

    # centered lockup
    title = []
    title.append(styled_text(600, 300, "LUDU", 118, "Liberation Serif", "700", "url(#brassText)", 8, "middle", 8))
    title.append(styled_text(600, 404, "ADDA", 102, "Liberation Serif", "700", "url(#brassText)", 10, "middle", 7))
    title.append(
        '''
        <line x1="470" y1="342" x2="575" y2="342" stroke="#E2B34A" stroke-width="2.2"/>
        <line x1="625" y1="342" x2="730" y2="342" stroke="#E2B34A" stroke-width="2.2"/>
        <polygon points="600,330 612,342 600,354 588,342" fill="#F0B429" stroke="#2A0E08" stroke-width="1.1"/>
        '''
    )
    title.append(styled_text(600, 456, "চার ঘরের আড্ডা", 28, "FreeSerif", "400", "#F4E7C8", 1.4, "middle", 0))

    plaque = '''
      <rect x="310" y="196" width="580" height="292" rx="22" fill="url(#plaque)" stroke="#E8C56A" stroke-width="3.5"/>
      <rect x="324" y="210" width="552" height="264" rx="14" fill="none" stroke="#8A5A1C" stroke-width="1.5"/>
    '''
    # frame
    frame = '''
      <rect x="28" y="22" width="1144" height="586" rx="18" fill="none" stroke="#E2B34A" stroke-width="2.2" opacity="0.55"/>
      <rect x="38" y="32" width="1124" height="566" rx="14" fill="none" stroke="#F4E7C8" stroke-width="1" opacity="0.18"/>
    '''
    body = "\n".join(parts)
    text = "\n".join(title)
    full = wrap(W_OG, H_OG, frame + body + plaque + text)
    text_only = wrap(W_OG, H_OG, text)
    return full, text_only


def banner_svgs():
    cx, cy = 930, 126
    rh, rv, arm = 150, 102, 34
    cap_h, radius = 48, 14
    inset = 5
    parts = [board_svg(cx, cy, rh, rv, arm, cap_h, radius)]
    pos = token_positions(cx, cy, rh, rv, arm, cap_h, inset)
    tr = 14
    parts.append(token(*pos["n"], tr, "gRed"))
    parts.append(token(*pos["e"], tr, "gBlue"))
    parts.append(token(*pos["s"], tr, "gGreen"))
    parts.append(token(*pos["w"], tr, "gGold"))
    parts.append(token(655, 156, 16, "gRed"))
    parts.append(token(724, 112, 15, "gGold"))
    parts.append(die(548, 146, 26))

    title = []
    title.append(styled_text(52, 96, "LUDU", 72, "Liberation Serif", "700", "url(#brassText)", 12, "start", 6))
    title.append(styled_text(52, 154, "ADDA", 60, "Liberation Serif", "700", "url(#brassText)", 10, "start", 5))
    title.append(styled_text(54, 192, "চার ঘরের আড্ডা", 22, "FreeSerif", "400", "#F4E7C8", 0.8, "start", 0))
    body = "\n".join(parts)
    text = "\n".join(title)
    full = wrap(W_BN, H_BN, body + text)
    text_only = wrap(W_BN, H_BN, text)
    return full, text_only


def wrap(w, h, inner) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
  <defs>{DEFS}</defs>
  {inner}
</svg>'''


def raster(svg: str, w: int, h: int) -> Image.Image:
    png = cairosvg.svg2png(bytestring=svg.encode("utf-8"), output_width=w, output_height=h)
    return Image.open(__import__("io").BytesIO(png)).convert("RGBA")


def ink_bbox(im: Image.Image, thresh=16):
    a = np.array(im.split()[-1])
    ys, xs = np.where(a > thresh)
    if len(xs) == 0:
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def composite(wood: Image.Image, fg: Image.Image) -> Image.Image:
    base = wood.convert("RGBA")
    if fg.size != base.size:
        raise SystemExit(f"size mismatch {fg.size} vs {base.size}")
    out = Image.alpha_composite(base, fg).convert("RGB")
    arr = np.asarray(out).astype(np.int16)
    rng = np.random.default_rng(1)
    grain = rng.integers(-7, 8, arr.shape, dtype=np.int16)
    arr = np.clip(arr + grain, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def main():
    og_full, og_text = og_svgs()
    bn_full, bn_text = banner_svgs()
    og_fg = raster(og_full, W_OG, H_OG)
    og_tx = raster(og_text, W_OG, H_OG)
    bn_fg = raster(bn_full, W_BN, H_BN)
    bn_tx = raster(bn_text, W_BN, H_BN)
    ob = ink_bbox(og_tx)
    bb = ink_bbox(bn_tx)
    print("og text bbox", ob)
    print("banner text bbox", bb)
    if ob is None or bb is None:
        raise SystemExit("missing title ink")
    # hard gates: nothing touches an edge; banner lockup stays left & above the feed chrome
    if ob[0] < 36 or ob[1] < 28 or ob[2] > W_OG - 36 or ob[3] > H_OG - 28:
        raise SystemExit(f"OG title too close to an edge: {ob}")
    if bb[0] < 24 or bb[2] >= 600 or bb[3] >= int(H_BN * 0.80) or bb[1] < 12:
        raise SystemExit(f"banner lockup outside safe zone: {bb}")
    og = composite(make_wood(W_OG, H_OG, 4, (0.5, 0.50)), og_fg)
    bn = composite(make_wood(W_BN, H_BN, 9, (0.72, 0.42)), bn_fg)
    og.save("/workspace/.grok/og-raw.png", "PNG")
    bn.save("/workspace/.grok/x-banner-raw.png", "PNG")
    print("wrote raw cards", og.size, bn.size)


if __name__ == "__main__":
    main()
