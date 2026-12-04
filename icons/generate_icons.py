#!/usr/bin/env python3
"""Generate the extension icons (16/48/128 px) with PIL.

Run once before loading the extension unpacked in Chrome:
    python3 icons/generate_icons.py

The icons are simple original artwork drawn with PIL: a white document page
with a folded corner, a red header band, and the letters "PDF".
No logos or artwork from any other product are used.
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load_font(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_icon(size):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = max(1, size // 16)
    # Page body: white rounded rectangle.
    d.rounded_rectangle(
        [pad, pad, size - pad, size - pad],
        radius=max(2, size // 8),
        fill=(255, 255, 255, 255),
        outline=(185, 28, 28, 255),
        width=max(1, size // 32),
    )
    # Folded top-right corner.
    fold = size // 4
    d.polygon(
        [
            (size - pad - fold, pad),
            (size - pad, pad + fold),
            (size - pad - fold, pad + fold),
        ],
        fill=(229, 231, 235, 255),
    )
    # Red header band with "PDF".
    band_h = max(4, size // 4)
    band_top = pad + size // 8
    d.rectangle(
        [pad + 1, band_top, size - pad - 1, band_top + band_h],
        fill=(185, 28, 28, 255),
    )
    font = load_font(max(6, int(band_h * 0.72)))
    text = "PDF"
    bbox = d.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    d.text(
        ((size - tw) / 2 - bbox[0], band_top + (band_h - th) / 2 - bbox[1]),
        text,
        font=font,
        fill=(255, 255, 255, 255),
    )
    # Grey text lines under the band.
    line_y = band_top + band_h + max(3, size // 12)
    line_h = max(1, size // 32)
    line_gap = max(3, size // 10)
    for i in range(3):
        y = line_y + i * line_gap
        if y + line_h > size - pad - 1:
            break
        width = size - 2 * pad - (size // 5 if i == 2 else 0)
        d.rectangle(
            [pad + size // 8, y, pad + size // 8 + width, y + line_h],
            fill=(156, 163, 175, 255),
        )
    return img


def main():
    for size in (16, 48, 128):
        img = draw_icon(size)
        out = os.path.join(HERE, "icon%d.png" % size)
        img.save(out, "PNG")
        print("wrote", out)


if __name__ == "__main__":
    main()
