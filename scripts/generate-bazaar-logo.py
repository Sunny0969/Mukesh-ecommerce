"""Render Bazaar wordmark JPG using the site Taskor font."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT_PATH = ROOT / "frontend/src/assets/fonts/taskor/TaskorDemoRegular-9M55L.ttf"
OUT_PATH = ROOT / "frontend/public/images/bazaar-logo.jpg"

FONT_SIZE = 128
LETTER_SPACING = round(FONT_SIZE * 0.04)  # matches mix.css / navbar
PADDING = 48

NAVY = (26, 26, 46)       # #1A1A2E
ORANGE = (249, 115, 22)   # #F97316
BG = (255, 255, 255)


def char_width(font, ch):
    bbox = font.getbbox(ch)
    return bbox[2] - bbox[0]


def text_width(font, text, spacing):
    if not text:
        return 0
    width = sum(char_width(font, ch) for ch in text)
    width += spacing * (len(text) - 1)
    return width


def draw_spaced_text(draw, x, y, text, font, fill, spacing):
    for i, ch in enumerate(text):
        draw.text((x, y), ch, font=font, fill=fill)
        x += char_width(font, ch)
        if i < len(text) - 1:
            x += spacing
    return x


def main():
    font = ImageFont.truetype(str(FONT_PATH), FONT_SIZE)

    word = "Bazaar"
    dot = "."

    word_w = text_width(font, word, LETTER_SPACING)
    dot_w = char_width(font, dot)
    total_w = word_w + dot_w

    ascent, descent = font.getmetrics()
    text_h = ascent + descent

    img_w = total_w + PADDING * 2
    img_h = text_h + PADDING * 2

    img = Image.new("RGB", (img_w, img_h), BG)
    draw = ImageDraw.Draw(img)

    y = PADDING
    x = PADDING
    x = draw_spaced_text(draw, x, y, word, font, NAVY, LETTER_SPACING)
    draw.text((x, y), dot, font=font, fill=ORANGE)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT_PATH, format="JPEG", quality=95, optimize=True)
    print(f"Wrote {OUT_PATH} ({img_w}x{img_h})")


if __name__ == "__main__":
    main()
