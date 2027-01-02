#!/usr/bin/env python3
"""
Zero-dependency PNG icon generator for RheumHub PWA (Python stdlib only).
Uses signed-distance-field (SDF) rendering for smooth anti-aliased icons matching the SVG brand mark.
"""

import math
import struct
import zlib
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT_DIR / "icons"


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if v < lo else (hi if v > hi else v)


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = clamp((x - edge0) / (edge1 - edge0))
    return t * t * (3.0 - 2.0 * t)


def mix(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def sd_rounded_box(px: float, py: float, bx: float, by: float, r: float) -> float:
    qx = abs(px) - bx + r
    qy = abs(py) - by + r
    outside = math.hypot(max(qx, 0.0), max(qy, 0.0))
    inside = min(max(qx, qy), 0.0)
    return outside + inside - r


def sd_segment(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    pax, pay = px - ax, py - ay
    bax, bay = bx - ax, by - ay
    denom = bax * bax + bay * bay
    h = clamp((pax * bax + pay * bay) / denom) if denom > 0 else 0.0
    return math.hypot(pax - bax * h, pay - bay * h)


def sd_arc_approx(px: float, py: float, pts: list[tuple[float, float]]) -> float:
    d = 1e9
    for i in range(len(pts) - 1):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        sd = sd_segment(px, py, ax, ay, bx, by)
        if sd < d:
            d = sd
    return d


def cubic_bezier(p0, p1, p2, p3, steps=28):
    out = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        out.append((x, y))
    return out


# Precompute brand curves in 28x28 viewBox space (matching sidebar SVG mark)
TOP_ARC = cubic_bezier((14.0, 5.5), (16.2, 5.5), (18.0, 7.1), (18.0, 9.1), 24) + cubic_bezier(
    (18.0, 9.1), (18.0, 10.4), (17.2, 11.5), (16.2, 12.3), 16
) + cubic_bezier((16.2, 12.3), (17.1, 12.9), (18.0, 13.8), (18.6, 14.8), 16)

BOT_ARC = cubic_bezier((14.0, 22.5), (11.8, 22.5), (10.0, 20.9), (10.0, 18.9), 24) + cubic_bezier(
    (10.0, 18.9), (10.0, 17.6), (10.8, 16.5), (11.8, 15.7), 16
) + cubic_bezier((11.8, 15.7), (10.9, 15.1), (10.0, 14.2), (9.4, 13.2), 16)


def write_png(path: Path, width: int, height: int, rgba_bytes: bytes):
    def chunk(ctype: bytes, data: bytes) -> bytes:
        c = ctype + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)  # filter byte None
        raw.extend(rgba_bytes[y * stride : (y + 1) * stride])
    idat = zlib.compress(bytes(raw), level=6)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    path.write_bytes(png)


def render_icon(size: int, maskable: bool = False, rounded: bool = True) -> bytes:
    buf = bytearray(size * size * 4)
    # Content scale inside icon (safe zone for maskable is ~68-74%)
    content_scale = 0.72 if maskable else 0.90
    aa = 1.15 / size

    for y in range(size):
        ny = (y + 0.5) / size  # 0..1
        for x in range(size):
            nx = (x + 0.5) / size  # 0..1

            # Background alpha (rounded square for standard icons, full bleed for maskable/apple)
            if rounded and not maskable:
                bg_d = sd_rounded_box(nx - 0.5, ny - 0.5, 0.48, 0.48, 0.21)
                bg_alpha = 1.0 - smoothstep(-aa, aa, bg_d)
            else:
                bg_alpha = 1.0

            if bg_alpha <= 0.0:
                continue

            # Rich clinical teal-to-indigo diagonal gradient
            grad_t = clamp(0.55 * nx + 0.55 * ny - 0.05)
            # #0f766e (15,118,110) -> #115e59 (17,94,89) -> #1e3a5f (30,58,95)
            if grad_t < 0.6:
                u = grad_t / 0.6
                br = mix(15.0, 17.0, u)
                bg = mix(118.0, 94.0, u)
                bb = mix(110.0, 89.0, u)
            else:
                u = (grad_t - 0.6) / 0.4
                br = mix(17.0, 30.0, u)
                bg = mix(94.0, 58.0, u)
                bb = mix(89.0, 95.0, u)

            # Subtle inner highlight ring
            glow = math.exp(-((nx - 0.28) ** 2 + (ny - 0.22) ** 2) * 3.8) * 28.0
            br = clamp(br + glow * 0.5, 0, 255)
            bg = clamp(bg + glow * 0.95, 0, 255)
            bb = clamp(bb + glow * 0.9, 0, 255)

            # Map into 28x28 SVG coordinates
            vx = (nx - 0.5) / content_scale * 28.0 + 14.0
            vy = (ny - 0.5) / content_scale * 28.0 + 14.0
            v_aa = (1.2 / size) * (28.0 / content_scale)

            # Subtle translucent halo circle behind joint mark
            halo_d = abs(math.hypot(vx - 14.0, vy - 14.0) - 7.6) - 0.45
            halo_a = (1.0 - smoothstep(-v_aa, v_aa, halo_d)) * 0.16

            # Main foreground joint mark (white)
            stroke_r = 1.08
            d_top = sd_arc_approx(vx, vy, TOP_ARC) - stroke_r
            d_bot = sd_arc_approx(vx, vy, BOT_ARC) - stroke_r
            d_dot = math.hypot(vx - 14.0, vy - 14.0) - 3.05

            fg_d = min(d_top, d_bot, d_dot)
            fg_a = 1.0 - smoothstep(-v_aa, v_aa, fg_d)

            # Composite halo then white foreground onto gradient background
            r = mix(br, 255.0, halo_a)
            g = mix(bg, 255.0, halo_a)
            b = mix(bb, 255.0, halo_a)

            r = mix(r, 255.0, fg_a)
            g = mix(g, 255.0, fg_a)
            b = mix(b, 255.0, fg_a)

            idx = (y * size + x) * 4
            buf[idx] = int(round(clamp(r, 0, 255)))
            buf[idx + 1] = int(round(clamp(g, 0, 255)))
            buf[idx + 2] = int(round(clamp(b, 0, 255)))
            buf[idx + 3] = int(round(clamp(bg_alpha * 255.0, 0, 255)))

    return bytes(buf)


def main():
    ICONS_DIR.mkdir(parents=True, exist_ok=True)

    # SVG source icon
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f766e"/>
      <stop offset="60%" stop-color="#115e59"/>
      <stop offset="100%" stop-color="#1e3a5f"/>
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="492" height="492" rx="108" fill="url(#g)"/>
  <g transform="translate(30,30) scale(16.14)">
    <circle cx="14" cy="14" r="7.6" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="0.9"/>
    <path d="M14 5.5c2.2 0 4 1.6 4 3.6 0 1.3-.8 2.4-1.8 3.2.9.6 1.8 1.5 2.4 2.5" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M14 22.5c-2.2 0-4-1.6-4-3.6 0-1.3.8-2.4 1.8-3.2-.9-.6-1.8-1.5-2.4-2.5" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="14" cy="14" r="3.05" fill="#ffffff"/>
  </g>
</svg>
"""
    (ICONS_DIR / "icon.svg").write_text(svg, encoding="utf-8")

    specs = [
        ("icon-192.png", 192, False, True),
        ("icon-512.png", 512, False, True),
        ("icon-maskable-512.png", 512, True, False),
        ("apple-touch-icon.png", 180, False, False),
    ]
    for name, sz, maskable, rounded in specs:
        data = render_icon(sz, maskable=maskable, rounded=rounded)
        out = ICONS_DIR / name
        write_png(out, sz, sz, data)
        print(f"Generated {out.name} ({sz}x{sz}, {out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
