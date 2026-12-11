#!/usr/bin/env python3
"""Generate dark/light 3D-shaded animated Buy Me a Coffee cards (Layout A GIFs).

Animation loop (48 frames @ 90ms = ~4.3s):
  1. Purchase (frames  0..15): Spinning 3D gold coin drops onto contactless reader -> Paid!
  2. Brew     (frames 16..28): Glossy 3D espresso stream pours into cup with rising crema
  3. Served   (frames 29..47): Steaming 3D cup glides to center on saucer -> Coffee Served!
"""

import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "support"

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"

PALETTES = {
    "dark": {
        "page": (13, 17, 23),
        "surface": (22, 27, 34),
        "border": (48, 54, 61),
        "text": (230, 237, 243),
        "muted": (157, 167, 179),
        "accent": (229, 197, 101),
        "emerald": (63, 185, 80),
        "stage_top": (28, 22, 18),
        "stage_bot": (15, 19, 25),
        "stage_glow": (185, 138, 52),
        "counter_top": (56, 40, 29),
        "counter_bot": (34, 24, 18),
        "counter_edge": (92, 68, 48),
        "pill_bg": (20, 25, 33, 215),
        "pill_border": (70, 78, 90, 220),
        "cup_body_l": (250, 246, 238),
        "cup_body_m": (232, 224, 210),
        "cup_body_r": (172, 162, 148),
        "steam": (245, 238, 225),
    },
    "light": {
        "page": (246, 245, 241),
        "surface": (255, 254, 250),
        "border": (222, 222, 212),
        "text": (37, 40, 33),
        "muted": (98, 102, 91),
        "accent": (138, 94, 0),
        "emerald": (26, 127, 55),
        "stage_top": (252, 244, 226),
        "stage_bot": (238, 225, 199),
        "stage_glow": (255, 215, 115),
        "counter_top": (196, 158, 114),
        "counter_bot": (154, 118, 82),
        "counter_edge": (224, 192, 150),
        "pill_bg": (255, 254, 250, 228),
        "pill_border": (210, 200, 178, 235),
        "cup_body_l": (255, 255, 255),
        "cup_body_m": (242, 237, 228),
        "cup_body_r": (198, 189, 175),
        "steam": (122, 92, 62),
    },
}


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def lerp(a, b, t):
    return a + (b - a) * t


def lerp_rgb(c1, c2, t):
    t = clamp(t)
    return tuple(int(round(lerp(a, b, t))) for a, b in zip(c1, c2))


def ease_out_cubic(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_in_out(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out_bounce(t):
    t = clamp(t)
    if t < 1 / 2.75:
        return 7.5625 * t * t
    elif t < 2 / 2.75:
        t -= 1.5 / 2.75
        return 7.5625 * t * t + 0.75
    elif t < 2.5 / 2.75:
        t -= 2.25 / 2.75
        return 7.5625 * t * t + 0.9375
    else:
        t -= 2.625 / 2.75
        return 7.5625 * t * t + 0.984375


def load_font(path, size):
    return ImageFont.truetype(path, int(round(size)))


def draw_radial_glow(canvas, cx, cy, radius, color, peak_alpha):
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    steps = 18
    for i in range(steps, 0, -1):
        frac = i / steps
        r = radius * frac
        a = int(peak_alpha * ((1 - frac) ** 1.65) + peak_alpha * 0.08)
        draw.ellipse((cx - r, cy - r * 0.65, cx + r, cy + r * 0.65), fill=(*color, clamp_alpha(a)))
    canvas.alpha_composite(overlay)


def clamp_alpha(a):
    return max(0, min(255, int(round(a))))


def draw_3d_coin(canvas, cx, cy, rx, ry, spin_angle, alpha=1.0):
    """Draw a spinning metallic 3D gold coin with beveled rim and specular shine."""
    if alpha <= 0.01:
        return
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    scale_x = max(0.16, abs(math.cos(spin_angle)))
    w = rx * scale_x
    thickness = max(3, int(round(rx * 0.24 * (1 - scale_x * 0.55))))
    # Extruded metallic edge (3D depth)
    edge_dir = 1 if math.sin(spin_angle) >= 0 else -1
    for dx in range(thickness, 0, -1):
        shade = lerp_rgb((152, 102, 16), (222, 170, 38), 1 - dx / max(1, thickness))
        draw.ellipse(
            (cx - w + edge_dir * dx, cy - ry, cx + w + edge_dir * dx, cy + ry),
            fill=(*shade, clamp_alpha(255 * alpha)),
        )
    # Front face gradient rings
    draw.ellipse((cx - w, cy - ry, cx + w, cy + ry), fill=(255, 214, 62, clamp_alpha(255 * alpha)))
    draw.ellipse(
        (cx - w * 0.86, cy - ry * 0.86, cx + w * 0.86, cy + ry * 0.86),
        fill=(245, 192, 34, clamp_alpha(255 * alpha)),
        outline=(255, 240, 150, clamp_alpha(240 * alpha)),
        width=max(2, int(rx * 0.09)),
    )
    # Specular highlight streak
    shine_x = cx - w * 0.28
    draw.ellipse(
        (shine_x - w * 0.3, cy - ry * 0.62, shine_x + w * 0.35, cy - ry * 0.12),
        fill=(255, 250, 210, clamp_alpha(150 * alpha)),
    )
    # Embossed "$" symbol when coin faces viewer
    if scale_x > 0.38:
        f = load_font(FONT_BOLD, max(12, ry * 1.18))
        bb = draw.textbbox((0, 0), "$", font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        draw.text((cx - tw / 2 + 1, cy - th / 2 - bb[1] + 2), "$", font=f, fill=(142, 92, 10, clamp_alpha(210 * alpha)))
        draw.text((cx - tw / 2, cy - th / 2 - bb[1]), "$", font=f, fill=(255, 248, 200, clamp_alpha(255 * alpha)))
    canvas.alpha_composite(overlay)


def draw_3d_terminal(canvas, cx, cy, scale, paid_progress, alpha=1.0):
    """Draw a sleek 3D contactless payment pad with animated NFC waves & paid check."""
    if alpha <= 0.01:
        return
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    pw, ph = 94 * scale, 56 * scale
    depth = 10 * scale
    x0, y0 = cx - pw / 2, cy - ph / 2
    # Soft drop shadow
    draw.ellipse(
        (x0 - 8 * scale, y0 + ph - 6 * scale, x0 + pw + 8 * scale, y0 + ph + 16 * scale),
        fill=(0, 0, 0, clamp_alpha(95 * alpha)),
    )
    # 3D side chassis
    draw.rounded_rectangle(
        (x0, y0 + depth, x0 + pw, y0 + ph + depth),
        radius=12 * scale,
        fill=(28, 34, 44, clamp_alpha(255 * alpha)),
    )
    # Top glass plate
    draw.rounded_rectangle(
        (x0, y0, x0 + pw, y0 + ph),
        radius=12 * scale,
        fill=(42, 50, 64, clamp_alpha(255 * alpha)),
        outline=(92, 106, 128, clamp_alpha(230 * alpha)),
        width=max(2, int(2 * scale)),
    )
    # Inner screen
    pad = 8 * scale
    scr_fill = lerp_rgb((22, 28, 38), (22, 68, 42), paid_progress)
    draw.rounded_rectangle(
        (x0 + pad, y0 + pad, x0 + pw - pad, y0 + ph - pad),
        radius=7 * scale,
        fill=(*scr_fill, clamp_alpha(255 * alpha)),
    )
    # Subtle glass sheen
    draw.polygon(
        [(x0 + pad, y0 + pad), (x0 + pw * 0.62, y0 + pad), (x0 + pw * 0.35, y0 + ph - pad), (x0 + pad, y0 + ph - pad)],
        fill=(255, 255, 255, clamp_alpha(22 * alpha)),
    )
    if paid_progress < 0.45:
        # Contactless NFC arcs
        for i in range(3):
            r = (9 + i * 7) * scale
            draw.arc(
                (cx - r, cy - r, cx + r, cy + r),
                start=-50,
                end=50,
                fill=(229, 197, 101, clamp_alpha((220 - i * 40) * alpha)),
                width=max(2, int(2.6 * scale)),
            )
    else:
        # Glowing emerald checkmark
        c_alpha = clamp_alpha(255 * alpha * clamp((paid_progress - 0.35) / 0.4))
        cr = 15 * scale
        draw.ellipse((cx - cr, cy - cr, cx + cr, cy + cr), fill=(46, 196, 86, c_alpha))
        pts = [
            (cx - 7 * scale, cy + 0.5 * scale),
            (cx - 1.5 * scale, cy + 6 * scale),
            (cx + 8 * scale, cy - 5.5 * scale),
        ]
        draw.line(pts, fill=(255, 255, 255, c_alpha), width=max(3, int(3.4 * scale)), joint="curve")
    canvas.alpha_composite(overlay)


def draw_3d_coffee_cup(canvas, cx, cy, scale, pal, fill_level=0.0, steam_t=0.0, steam_alpha=0.0, glow_alpha=0.0):
    """Draw a glossy 3D shaded ceramic coffee cup on a porcelain saucer with golden sleeve."""
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Warm spotlight glow under served cup
    if glow_alpha > 0.01:
        draw_radial_glow(canvas, cx, cy + 36 * scale, 102 * scale, pal["stage_glow"], int(125 * glow_alpha))

    # Saucer drop shadow
    draw.ellipse(
        (cx - 72 * scale, cy + 34 * scale, cx + 72 * scale, cy + 64 * scale),
        fill=(0, 0, 0, 105),
    )

    # 3D Porcelain Saucer (rim + inner well)
    draw.ellipse(
        (cx - 66 * scale, cy + 28 * scale, cx + 66 * scale, cy + 56 * scale),
        fill=(*pal["cup_body_r"], 255),
    )
    draw.ellipse(
        (cx - 66 * scale, cy + 24 * scale, cx + 66 * scale, cy + 51 * scale),
        fill=(*pal["cup_body_l"], 255),
        outline=(*pal["cup_body_r"], 200),
        width=max(2, int(1.6 * scale)),
    )
    draw.ellipse(
        (cx - 42 * scale, cy + 30 * scale, cx + 42 * scale, cy + 46 * scale),
        fill=(*pal["cup_body_m"], 255),
    )

    # 3D Handle on right side
    hx0 = cx + 28 * scale
    hy0 = cy - 28 * scale
    draw.arc(
        (hx0, hy0, hx0 + 36 * scale, hy0 + 46 * scale),
        start=-82,
        end=88,
        fill=(*pal["cup_body_r"], 255),
        width=max(6, int(10 * scale)),
    )
    draw.arc(
        (hx0 + 1 * scale, hy0 + 1 * scale, hx0 + 34 * scale, hy0 + 44 * scale),
        start=-78,
        end=82,
        fill=(*pal["cup_body_l"], 255),
        width=max(3, int(5.5 * scale)),
    )

    # Cup cylindrical body (tapered trapezoid drawn in vertical shaded strips with curved bottom edge!)
    top_w = 46 * scale
    bot_w = 34 * scale
    cup_top_y = cy - 46 * scale
    cup_bot_y = cy + 37 * scale

    # Soft ambient occlusion ring where cup base meets saucer well
    draw.ellipse(
        (cx - bot_w - 4 * scale, cup_bot_y - 3 * scale, cx + bot_w + 4 * scale, cup_bot_y + 12 * scale),
        fill=(0, 0, 0, 58),
    )

    slices = 44
    for i in range(slices):
        u0 = i / slices
        u1 = (i + 1) / slices
        # Cylindrical surface normal lighting (highlight on left-front u~0.26)
        ang = (u0 - 0.5) * math.pi
        light = max(0.0, math.cos(ang + 0.55))
        spec = max(0.0, math.cos(ang + 0.72)) ** 9
        base_col = lerp_rgb(pal["cup_body_r"], pal["cup_body_l"], light * 0.85 + 0.15)
        col = lerp_rgb(base_col, (255, 255, 255), spec * 0.65)
        tx0 = cx - top_w + 2 * top_w * u0
        tx1 = cx - top_w + 2 * top_w * u1 + 1
        bx0 = cx - bot_w + 2 * bot_w * u0
        bx1 = cx - bot_w + 2 * bot_w * u1 + 1
        dip0 = 6.5 * scale * math.sin(u0 * math.pi)
        dip1 = 6.5 * scale * math.sin(u1 * math.pi)
        draw.polygon([(tx0, cup_top_y), (tx1, cup_top_y), (bx1, cup_bot_y + dip1), (bx0, cup_bot_y + dip0)], fill=(*col, 255))

    # Golden Buy-Me-a-Coffee 3D curved wrap sleeve across middle of cup
    band_top = cup_top_y + 24 * scale
    band_bot = cup_top_y + 56 * scale
    for i in range(slices):
        u0 = i / slices
        u1 = (i + 1) / slices
        ang = (u0 - 0.5) * math.pi
        light = max(0.0, math.cos(ang + 0.52))
        spec = max(0.0, math.cos(ang + 0.72)) ** 8
        g_col = lerp_rgb((178, 132, 12), (255, 221, 0), light * 0.85 + 0.15)
        g_col = lerp_rgb(g_col, (255, 252, 210), spec * 0.55)
        wt = lerp(top_w, bot_w, (band_top - cup_top_y) / (cup_bot_y - cup_top_y))
        wb = lerp(top_w, bot_w, (band_bot - cup_top_y) / (cup_bot_y - cup_top_y))
        # Subtle 3D perspective dip in the middle of the cylinder
        dip_t = 6.5 * scale * math.sin(u0 * math.pi)
        dip_t1 = 6.5 * scale * math.sin(u1 * math.pi)
        dip_b = 5.5 * scale * math.sin(u0 * math.pi)
        dip_b1 = 5.5 * scale * math.sin(u1 * math.pi)
        draw.polygon(
            [
                (cx - wt + 2 * wt * u0, band_top + dip_t),
                (cx - wt + 2 * wt * u1 + 1, band_top + dip_t1),
                (cx - wb + 2 * wb * u1 + 1, band_bot + dip_b1),
                (cx - wb + 2 * wb * u0, band_bot + dip_b),
            ],
            fill=(*g_col, 255),
        )

    # Tiny embossed dark coffee bean emblem on the golden sleeve
    bean_y = (band_top + band_bot) / 2 + 5 * scale
    draw.ellipse(
        (cx - 8 * scale, bean_y - 9.5 * scale, cx + 8 * scale, bean_y + 9.5 * scale),
        fill=(62, 38, 18, 225),
    )
    draw.arc(
        (cx - 4 * scale, bean_y - 7 * scale, cx + 5 * scale, bean_y + 7 * scale),
        start=210,
        end=35,
        fill=(255, 221, 0, 220),
        width=max(2, int(1.8 * scale)),
    )

    # Cup top rim (3D oval opening)
    rim_ry = 13.5 * scale
    draw.ellipse(
        (cx - top_w, cup_top_y - rim_ry, cx + top_w, cup_top_y + rim_ry),
        fill=(*pal["cup_body_l"], 255),
        outline=(*pal["cup_body_r"], 210),
        width=max(2, int(1.8 * scale)),
    )
    inner_w = top_w - 5 * scale
    inner_ry = rim_ry - 3 * scale
    # Interior depth
    draw.ellipse(
        (cx - inner_w, cup_top_y - inner_ry, cx + inner_w, cup_top_y + inner_ry),
        fill=(78, 66, 56, 255),
    )

    # Rich espresso & golden crema surface inside cup (rises with fill_level)
    if fill_level > 0.02:
        liq_y = lerp(cup_top_y + 5.5 * scale, cup_top_y + 1.0 * scale, fill_level)
        liq_w = inner_w * lerp(0.84, 0.99, fill_level)
        liq_ry = inner_ry * lerp(0.75, 0.95, fill_level)
        # Espresso body
        draw.ellipse((cx - liq_w, liq_y - liq_ry, cx + liq_w, liq_y + liq_ry), fill=(84, 42, 16, 255))
        # Golden crema swirl highlight
        draw.ellipse(
            (cx - liq_w * 0.78, liq_y - liq_ry * 0.68, cx + liq_w * 0.65, liq_y + liq_ry * 0.55),
            fill=(178, 118, 52, 225),
        )
        # Latte art heart / foam gloss
        if fill_level > 0.7:
            ha = clamp_alpha(230 * clamp((fill_level - 0.7) / 0.3))
            draw.ellipse((cx - 9 * scale, liq_y - 4.5 * scale, cx + 1 * scale, liq_y + 3 * scale), fill=(246, 232, 206, ha))
            draw.ellipse((cx - 1 * scale, liq_y - 4.5 * scale, cx + 9 * scale, liq_y + 3 * scale), fill=(246, 232, 206, ha))
            draw.polygon(
                [(cx - 8.2 * scale, liq_y + 0.5 * scale), (cx + 8.2 * scale, liq_y + 0.5 * scale), (cx, liq_y + 6.8 * scale)],
                fill=(246, 232, 206, ha),
            )

    canvas.alpha_composite(overlay)

    # Soft rising volumetric 3D steam plumes
    if steam_alpha > 0.02:
        steam_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(steam_layer)
        for idx, (ox, phase, h_mult) in enumerate([(-17, 0.0, 0.92), (0, 2.1, 1.15), (17, 4.2, 0.88)]):
            pts = []
            seg = 16
            for k in range(seg + 1):
                p = k / seg
                sy = cup_top_y - 10 * scale - p * 54 * scale * h_mult
                sx = cx + ox * scale + math.sin(p * 4.6 - steam_t * 2 * math.pi + phase) * (7.5 * scale * (0.4 + p))
                pts.append((sx, sy))
            for k in range(seg):
                p = k / seg
                fade = math.sin(p * math.pi)
                a = clamp_alpha(155 * steam_alpha * fade)
                w = max(2, int((5.2 * (1 - p * 0.45)) * scale))
                sdraw.line([pts[k], pts[k + 1]], fill=(*pal["steam"], a), width=w)
        steam_layer = steam_layer.filter(ImageFilter.GaussianBlur(radius=max(1.2, 2.0 * scale)))
        canvas.alpha_composite(steam_layer)


def draw_espresso_pour(canvas, cx, top_y, cup_y, scale, progress):
    """Draw a glossy chrome espresso spout and streaming golden-brown coffee pour."""
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Minimalist metallic espresso spout descending from top edge
    sp_drop = ease_out_cubic(clamp(progress * 4)) * (1 - ease_in_out(clamp((progress - 0.8) / 0.2)))
    sy = top_y - 26 * scale + sp_drop * 30 * scale
    draw.rounded_rectangle(
        (cx - 24 * scale, sy, cx + 24 * scale, sy + 18 * scale),
        radius=5 * scale,
        fill=(76, 84, 96, 255),
        outline=(155, 166, 180, 220),
        width=max(2, int(1.5 * scale)),
    )
    draw.rounded_rectangle((cx - 8 * scale, sy + 16 * scale, cx + 8 * scale, sy + 28 * scale), radius=3 * scale, fill=(116, 126, 140, 255))

    # Pour stream
    stream_start = clamp((progress - 0.08) / 0.14)
    stream_end = clamp((progress - 0.76) / 0.16)
    if stream_start > 0 and stream_end < 1:
        y1 = lerp(sy + 26 * scale, cup_y, stream_end)
        y2 = lerp(sy + 26 * scale, cup_y, stream_start)
        sw = (5.2 + 0.8 * math.sin(progress * 28)) * scale
        draw.rounded_rectangle((cx - sw / 2, y1, cx + sw / 2, y2), radius=sw / 2, fill=(104, 52, 20, 245))
        draw.rounded_rectangle((cx - sw * 0.22, y1, cx + sw * 0.08, y2), radius=sw / 4, fill=(214, 152, 74, 215))
        # Tiny crema splash rings when stream hits cup
        if stream_start >= 0.92 and stream_end < 0.2:
            r_ring = (8 + (progress * 42) % 16) * scale
            draw.ellipse(
                (cx - r_ring, cup_y - r_ring * 0.35, cx + r_ring, cup_y + r_ring * 0.35),
                outline=(235, 188, 118, 175),
                width=max(2, int(1.8 * scale)),
            )
    canvas.alpha_composite(overlay)


def draw_sparkles(canvas, cx, cy, scale, t, alpha):
    if alpha <= 0.02:
        return
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    stars = [(-68, -42, 0.0, 1.0), (68, -36, 0.33, 0.9), (-54, 10, 0.66, 0.72), (62, 16, 0.18, 0.78)]
    for ox, oy, ph, sz in stars:
        pulse = 0.5 + 0.5 * math.sin((t + ph) * 2 * math.pi)
        r = (5.5 + 4.5 * pulse) * scale * sz
        sx, sy = cx + ox * scale, cy + oy * scale - pulse * 5 * scale
        a = clamp_alpha(235 * alpha * (0.35 + 0.65 * pulse))
        pts = [
            (sx, sy - r),
            (sx + r * 0.28, sy - r * 0.28),
            (sx + r, sy),
            (sx + r * 0.28, sy + r * 0.28),
            (sx, sy + r),
            (sx - r * 0.28, sy + r * 0.28),
            (sx - r, sy),
            (sx - r * 0.28, sy - r * 0.28),
        ]
        draw.polygon(pts, fill=(255, 226, 112, a))
    canvas.alpha_composite(overlay)


def draw_status_pill(canvas, x, y, text, dot_color, pal, scale):
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    font = load_font(FONT_BOLD, 11.2 * scale)
    bb = draw.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 11 * scale, 6 * scale
    dot_r = 4 * scale
    pw = pad_x * 2 + dot_r * 2 + 7 * scale + tw
    ph = th + pad_y * 2 + 2 * scale
    draw.rounded_rectangle(
        (x, y, x + pw, y + ph),
        radius=ph / 2,
        fill=pal["pill_bg"],
        outline=pal["pill_border"],
        width=max(1, int(1.2 * scale)),
    )
    dx = x + pad_x + dot_r
    dy = y + ph / 2
    draw.ellipse((dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r), fill=(*dot_color, 255))
    draw.text((dx + dot_r + 7 * scale, y + (ph - th) / 2 - bb[1]), text, font=font, fill=(*pal["text"], 255))
    canvas.alpha_composite(overlay)


def render_frame(frame_idx, total_frames, theme, compact=False):
    pal = PALETTES[theme]
    S = 2  # 2x supersampling for razor-sharp antialiasing
    W = (320 if compact else 400) * S
    panel_w = (320 if compact else 388) * S
    stage_h = (132 if compact else 148) * S
    body_h = (150 if compact else 148) * S
    panel_h = stage_h + body_h
    H = panel_h + 12 * S
    rad = 14 * S

    # Base canvas (matches GitHub page background cleanly around card corners)
    img = Image.new("RGBA", (W, H), (*pal["page"], 255))

    # Build rounded card panel on an RGBA layer
    card = Image.new("RGBA", (panel_w, panel_h), (*pal["surface"], 255))

    # Top 3D Stage rendered on its own layer so glows never bleed onto the static card body
    stage = Image.new("RGBA", (panel_w, stage_h), (*pal["stage_top"], 255))
    sdraw = ImageDraw.Draw(stage)
    for y in range(stage_h):
        col = lerp_rgb(pal["stage_top"], pal["stage_bot"], y / max(1, stage_h - 1))
        sdraw.line([(0, y), (panel_w, y)], fill=(*col, 255))

    # Studio warm ambient glow
    draw_radial_glow(stage, panel_w * 0.5, stage_h * 0.50, panel_w * 0.42, pal["stage_glow"], 68 if theme == "dark" else 88)

    # 3D perspective cafe counter at bottom of stage
    counter_y = int(stage_h * 0.75)
    sdraw = ImageDraw.Draw(stage)
    for y in range(counter_y, stage_h):
        t_c = (y - counter_y) / max(1, stage_h - counter_y - 1)
        col = lerp_rgb(pal["counter_top"], pal["counter_bot"], t_c)
        sdraw.line([(0, y), (panel_w, y)], fill=(*col, 255))
    sdraw.line([(0, counter_y), (panel_w, counter_y)], fill=(*pal["counter_edge"], 220), width=S)

    # Animation timeline (48 frames):
    #   Phase 1: Purchase (0..15)
    #   Phase 2: Brew     (16..28)
    #   Phase 3: Served   (29..47)
    sc = (0.78 if compact else 0.88) * S
    center_x = panel_w * 0.50
    stage_cy = stage_h * 0.62

    if frame_idx <= 15:
        t = frame_idx / 15.0
        cup_x = panel_w * 0.69
        term_x = panel_w * 0.30
        term_y = stage_h * 0.68
        paid_p = clamp((t - 0.56) / 0.24)
        draw_3d_terminal(stage, term_x, term_y, sc * 0.94, paid_p, alpha=1.0)
        drop_t = clamp(t / 0.58)
        coin_y = lerp(stage_h * 0.16, term_y - 18 * sc, ease_out_bounce(drop_t))
        coin_alpha = 1.0 - clamp((t - 0.60) / 0.16)
        spin = t * 2.4 * math.pi
        draw_3d_coin(stage, term_x, coin_y, 20 * sc, 20 * sc, spin, alpha=coin_alpha)
        if t >= 0.58:
            rt = clamp((t - 0.58) / 0.35)
            rr = lerp(14, 52, rt) * sc
            rip = Image.new("RGBA", stage.size, (0, 0, 0, 0))
            ImageDraw.Draw(rip).ellipse(
                (term_x - rr, term_y - rr * 0.6, term_x + rr, term_y + rr * 0.6),
                outline=(*pal["emerald"], clamp_alpha(220 * (1 - rt))),
                width=max(2, int(2.6 * sc)),
            )
            stage.alpha_composite(rip)
        draw_3d_coffee_cup(stage, cup_x, stage_cy, sc * 0.90, pal, fill_level=0.0)
        pill_text = "Order Paid!" if t >= 0.62 else "Buy a Coffee"
        pill_dot = pal["emerald"] if t >= 0.62 else pal["accent"]
        draw_status_pill(stage, 14 * S, 12 * S, pill_text, pill_dot, pal, S)

    elif frame_idx <= 28:
        t = (frame_idx - 16) / 12.0
        fade_term = 1.0 - clamp(t / 0.35)
        draw_3d_terminal(stage, panel_w * 0.30 - 24 * S * t, stage_h * 0.68, sc * 0.94, 1.0, alpha=fade_term)
        cup_x = lerp(panel_w * 0.69, center_x, ease_in_out(clamp(t / 0.42)))
        pour_t = clamp((t - 0.15) / 0.85)
        fill = ease_in_out(clamp((t - 0.25) / 0.72))
        draw_3d_coffee_cup(stage, cup_x, stage_cy, sc * lerp(0.90, 0.96, ease_in_out(t)), pal, fill_level=fill, steam_t=t * 0.6, steam_alpha=clamp((fill - 0.5) * 1.4))
        draw_espresso_pour(stage, center_x, 0, stage_cy - 42 * sc, sc * 0.92, pour_t)
        draw_status_pill(stage, 14 * S, 12 * S, "Brewing Fresh...", pal["accent"], pal, S)

    else:
        t = (frame_idx - 29) / 18.0
        bob = math.sin(t * math.pi) * 3.0 * S
        glow_a = math.sin(clamp(t * 1.15) * math.pi) * 0.85 + 0.25
        steam_a = 1.0 - clamp((t - 0.86) / 0.14)
        end_blend = ease_in_out(clamp((t - 0.82) / 0.18))
        cup_x = lerp(center_x, panel_w * 0.69, end_blend)
        cup_sc = sc * lerp(0.98, 0.90, end_blend)
        if end_blend > 0.05:
            draw_3d_terminal(stage, panel_w * 0.30, stage_h * 0.68, sc * 0.94, 0.0, alpha=end_blend)
        draw_3d_coffee_cup(
            stage,
            cup_x,
            stage_cy - bob * (1 - end_blend),
            cup_sc,
            pal,
            fill_level=lerp(1.0, 0.0, end_blend),
            steam_t=t * 1.6,
            steam_alpha=steam_a,
            glow_alpha=glow_a * (1 - end_blend),
        )
        draw_sparkles(stage, center_x, stage_cy, sc, t * 1.4, (1 - end_blend))
        draw_status_pill(stage, 14 * S, 12 * S, "Coffee Served!", pal["emerald"], pal, S)

    card.paste(stage, (0, 0))

    # Crisp divider between 3D stage and card body
    cdraw = ImageDraw.Draw(card)
    cdraw.line([(0, stage_h), (panel_w, stage_h)], fill=(*pal["border"], 255), width=S)

    # Bottom Layout A card typography (matching generate-support.mjs palette & copy)
    bx = 22 * S
    by = stage_h
    f_eyebrow = load_font(FONT_BOLD, 10.5 * S)
    f_title = load_font(FONT_BOLD, (21 if compact else 23) * S)
    f_body = load_font(FONT_REG, (15 if compact else 16.5) * S)
    f_cta = load_font(FONT_BOLD, (14.5 if compact else 15.5) * S)

    cdraw.text((bx, by + 18 * S), "FUEL THE NEXT IDEA", font=f_eyebrow, fill=(*pal["accent"], 255))
    cdraw.text((bx, by + 36 * S), "Buy me a coffee", font=f_title, fill=(*pal["text"], 255))
    cdraw.text((bx, by + 69 * S), "Support my tutorials and projects.", font=f_body, fill=(*pal["muted"], 255))
    cdraw.line([(bx, by + 104 * S), (panel_w - bx, by + 104 * S)], fill=(*pal["border"], 255), width=S)
    cdraw.text((bx, by + 116 * S), "Support the next tutorial", font=f_cta, fill=(*pal["accent"], 255))
    # Crisp vector ↗ arrow (avoids missing-glyph box in Liberation Sans)
    ax, ay = panel_w - bx - 10 * S, by + 120 * S
    asz = 9.5 * S
    aw = max(2, int(2.0 * S))
    acol = (*pal["accent"], 255)
    cdraw.line([(ax, ay + asz), (ax + asz, ay)], fill=acol, width=aw)
    cdraw.line([(ax + asz * 0.25, ay), (ax + asz, ay), (ax + asz, ay + asz * 0.75)], fill=acol, width=aw, joint="curve")

    # Rounded card mask & crisp 1px border
    mask = Image.new("L", (panel_w, panel_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, panel_w - 1, panel_h - 1), radius=rad, fill=255)
    img.paste(card, (0, 0), mask)

    border_overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(border_overlay).rounded_rectangle(
        (S // 2, S // 2, panel_w - S // 2 - 1, panel_h - S // 2 - 1),
        radius=rad,
        outline=(*pal["border"], 255),
        width=S,
    )
    img.alpha_composite(border_overlay)

    # Downscale 2x -> 1x with LANCZOS for silky antialiasing
    return img.convert("RGB").resize((W // S, H // S), Image.Resampling.LANCZOS)


def build_gif(theme, compact=False):
    total_frames = 48
    rgb_frames = [render_frame(i, total_frames, theme, compact=compact) for i in range(total_frames)]

    # Build a shared 128-color palette across key frames so colors stay rock-steady with zero flicker
    sample_indices = [0, 8, 12, 20, 26, 34, 42]
    sw, sh = rgb_frames[0].size
    strip = Image.new("RGB", (sw * len(sample_indices), sh))
    for i, idx in enumerate(sample_indices):
        strip.paste(rgb_frames[idx], (i * sw, 0))
    master_palette = strip.quantize(colors=128, method=Image.Quantize.MEDIANCUT)

    p_frames = [
        frame.quantize(palette=master_palette, dither=Image.Dither.NONE)
        for frame in rgb_frames
    ]

    suffix = "-compact" if compact else ""
    out_path = OUT_DIR / f"coffee-{theme}{suffix}.gif"
    durations = [90] * total_frames
    durations[12] = 220  # brief beat on Paid!
    durations[36] = 260  # warm pause on Coffee Served!
    p_frames[0].save(
        out_path,
        save_all=True,
        append_images=p_frames[1:],
        duration=durations,
        loop=0,
        optimize=True,
        disposal=2,
    )
    return out_path, rgb_frames


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    preview_dir = os.environ.get("COFFEE_PREVIEW_DIR")
    for theme in ("dark", "light"):
        for compact in (False, True):
            path, frames = build_gif(theme, compact=compact)
            size_kb = path.stat().st_size / 1024
            print(f"Saved {path.relative_to(ROOT)} ({size_kb:.1f} KB)")
            if preview_dir and not compact:
                pdir = Path(preview_dir)
                pdir.mkdir(parents=True, exist_ok=True)
                # Save a 3-stage contact sheet (Purchase, Brew, Served) for visual QA
                w, h = frames[0].size
                sheet = Image.new("RGB", (w * 3 + 24, h), PALETTES[theme]["page"])
                for col, idx in enumerate((6, 22, 36)):
                    sheet.paste(frames[idx], (col * (w + 12), 0))
                sheet.save(pdir / f"coffee-{theme}-stages.png")


if __name__ == "__main__":
    main()
