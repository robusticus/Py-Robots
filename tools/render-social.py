"""Render the social card after running node tools/render-social.mjs. Requires Pillow and NumPy."""

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 2
W, H = 1200, 630
y, x = np.mgrid[0:H * S, 0:W * S].astype(float) / S
spot = np.exp(-(((x - 845) / 365) ** 2 + ((y - 300) / 240) ** 2))
floor = np.exp(-(((x - 845) / 390) ** 2 + ((y - 515) / 95) ** 2))
base = np.zeros((H * S, W * S, 3), dtype=np.uint8)
for i, (dark, glow, ground) in enumerate([(9, 24, 9), (15, 34, 35), (28, 53, 39)]):
    base[:, :, i] = np.clip(dark + spot * glow + floor * ground, 0, 255)
im = Image.fromarray(base, "RGB").convert("RGBA")
overlay = Image.new("RGBA", im.size)
d = ImageDraw.Draw(overlay)


def line(points, fill, width=1):
    d.line([(round(a * S), round(b * S)) for a, b in points], fill=fill, width=width * S)


def rect(box, fill=None, outline=None, width=1):
    d.rectangle(tuple(round(v * S) for v in box), fill=fill, outline=outline, width=width * S)


# Perspective floor.
for end in range(-900, 2300, 75):
    line([(845, 330), (end, 630)], (65, 118, 133, 85))
for yy in [340, 347, 356, 369, 386, 409, 438, 476, 526, 590, 629]:
    line([(0, yy), (1200, yy)], (65, 118, 133, 76))
line([(36, 32), (1164, 32)], (78, 106, 123, 130))
line([(36, 598), (1164, 598)], (78, 106, 123, 130))
line([(36, 32), (110, 32)], (187, 250, 80, 255), 3)
line([(1090, 598), (1164, 598)], (187, 250, 80, 255), 3)
im = Image.alpha_composite(im, overlay)
shadow = Image.new("RGBA", im.size)
sd = ImageDraw.Draw(shadow)
sd.ellipse((575 * S, 430 * S, 1115 * S, 505 * S), fill=(0, 0, 0, 195))
im = Image.alpha_composite(im, shadow.filter(ImageFilter.GaussianBlur(15 * S)))

mesh = json.loads(Path(".data/social-mesh.json").read_text(encoding="utf-8"))
x0, y0, x1, y1 = mesh["bounds"]
scale = min(570 / (x1 - x0), 425 / (y1 - y0))
ox = 845 - (x0 + x1) * scale / 2
oy = 314 - (y0 + y1) * scale / 2
# Depth testing keeps overlapping armor plates and rounded surfaces clean.
depth = np.full((H * S, W * S), -np.inf, dtype=np.float32)
pixels = np.array(im)
for _, points, rgb in mesh["triangles"]:
    p = np.array(points, dtype=float)
    p[:, 0] = (ox + p[:, 0] * scale) * S
    p[:, 1] = (oy + p[:, 1] * scale) * S
    ax, ay, az = p[0]
    bx, by, bz = p[1]
    cx, cy, cz = p[2]
    left, right = max(0, int(min(ax, bx, cx))), min(W * S, int(max(ax, bx, cx)) + 1)
    top, bottom = max(0, int(min(ay, by, cy))), min(H * S, int(max(ay, by, cy)) + 1)
    det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if left >= right or top >= bottom or abs(det) < 1e-8:
        continue
    yy, xx = np.mgrid[top:bottom, left:right]
    u = ((by - cy) * (xx - cx) + (cx - bx) * (yy - cy)) / det
    v = ((cy - ay) * (xx - cx) + (ax - cx) * (yy - cy)) / det
    w = 1 - u - v
    z = u * az + v * bz + w * cz
    region = depth[top:bottom, left:right]
    mask = (u >= 0) & (v >= 0) & (w >= 0) & (z > region)
    region[mask] = z[mask]
    pixels[top:bottom, left:right][mask] = (*rgb, 255)
im = Image.fromarray(pixels, "RGBA")

fonts = Path("C:/Windows/Fonts")


def font(name, size):
    return ImageFont.truetype(str(fonts / name), size * S)


def label(x, y, value, face, size, color):
    ImageDraw.Draw(im).text((x * S, y * S), value, font=font(face, size), fill=color, anchor="lt")


def centered_label(center, y, value, face, size, color):
    draw = ImageDraw.Draw(im)
    face = font(face, size)
    left, top, right, bottom = draw.textbbox((0, 0), value, font=face, anchor="lt")
    draw.text((center * S - (left + right) / 2, y * S), value, font=face, fill=color, anchor="lt")


# The mark matches the site's favicon and header.
mark = [(0, 32), (11, 4), (40, 4), (33, 21), (17, 21), (20, 14), (28, 14),
        (29, 11), (17, 11), (9, 32)]
draw = ImageDraw.Draw(im)
brand_left = 58
draw.polygon([((brand_left + a * 1.9) * S, (50 + b * 1.9) * S) for a, b in mark], fill="#bbfa50")
draw.polygon([((brand_left + a * 1.9) * S, (50 + b * 1.9) * S) for a, b in [(13, 32), (16, 24), (28, 24), (25, 32)]],
             fill="#bbfa50")
label(brand_left + 92, 63, "PY-ROBOTS", "segoeuib.ttf", 46, "#eef4f9")
label(58, 275, "Code your bot.", "segoeuib.ttf", 64, "#ffffff")
label(58, 350, "Enter the arena.", "segoeui.ttf", 48, "#a5b8cb")
label(58, 565, "PY-ROBOTS  /  ROBOT COMBAT", "consola.ttf", 19, "#8195aa")
im.convert("RGB").resize((W, H), Image.Resampling.LANCZOS).save("preview/social-card.png", optimize=True)
