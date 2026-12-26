#!/usr/bin/env python3
"""Demo cards + screenshots for Aura Arena. Cobalt glassmorphism.

Honest note: headless Chrome is unavailable in this environment, so these
1920x1080 images are animated-card recreations of the real game UI
(static/index.html + styles.css), not live screen captures. Replace with
real captures before submitting if possible.
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1920, 1080
OUT = os.path.expanduser("~/workspace/cloud9-aura-arena/demo-assets")
os.makedirs(OUT, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def f(path, size): return ImageFont.truetype(path, size)

def bg():
    img = Image.new("RGB", (W, H), (4, 18, 52))
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(H):
        t = i / H
        d.line([(0, i), (W, i)], fill=(int(4+10*t), int(18+30*t), int(52+90*t)))
    for cx, cy, r, a in [(300, 200, 420, 60), (1650, 850, 520, 50), (1500, 150, 300, 40)]:
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse([cx-r, cy-r, cx+r, cy+r], fill=(0, 90, 200, a))
        img.paste(Image.alpha_composite(img.convert("RGBA"),
                  glow.filter(ImageFilter.GaussianBlur(120))).convert("RGB"), (0, 0))
    return img

def glass(d, box, radius=28):
    d.rounded_rectangle(box, radius, fill=(10, 40, 95, 165), outline=(125, 180, 255, 190), width=2)

def face(d, cx, cy, s=1.0):
    w, h = 150*s, 128*s
    d.rounded_rectangle([cx-w/2, cy-h/2, cx+w/2, cy+h/2], 42*s,
                        fill=(0, 71, 171, 110), outline=(125, 180, 255), width=max(2, int(3*s)))
    for ex in (-32, 32):
        d.ellipse([cx+ex*s-12*s, cy-18*s, cx+ex*s+12*s, cy+6*s], fill=(191, 224, 255))
    d.arc([cx-34*s, cy+8*s, cx+34*s, cy+52*s], 15, 165, fill=(191, 224, 255), width=max(2, int(4*s)))
    d.line([cx, cy-h/2, cx, cy-h/2-26*s], fill=(125, 180, 255), width=max(2, int(3*s)))
    d.ellipse([cx-8*s, cy-h/2-42*s, cx+8*s, cy-h/2-26*s], fill=(255, 211, 77))

def text(d, xy, s, font, fill=(230, 242, 255), anchor="la"):
    d.text(xy, s, font=font, fill=fill, anchor=anchor)

def orb(d, cx, cy, r=62, kind="cobalt"):
    palettes = {
        "cobalt": [(207, 230, 255), (47, 123, 255), (0, 71, 171)],
        "gold": [(255, 243, 196), (255, 211, 77), (201, 138, 0)],
    }
    light, mid, deep = palettes[kind]
    for i in range(12, 0, -1):
        t = i / 12
        col = tuple(int(deep[c] + (mid[c]-deep[c]) * (1-t)) for c in range(3))
        d.ellipse([cx-r*t, cy-r*t, cx+r*t, cy+r*t], fill=col + (255,))
    d.ellipse([cx-r, cy-r, cx+r, cy+r], outline=(220, 234, 255), width=3)
    d.ellipse([cx-r*0.55, cy-r*0.62, cx-r*0.05, cy-r*0.15], fill=light + (235,))
    d.ellipse([cx-r*0.28, cy-r*0.28, cx+r*0.28, cy+r*0.28], fill=(255, 255, 255, 220))

def decoy(d, cx, cy, r=62):
    for i in range(12, 0, -1):
        t = i / 12
        col = (int(143 + (255-143)*(1-t)), int(16 + (77-16)*(1-t)), int(32 + (94-32)*(1-t)))
        d.rounded_rectangle([cx-r*t, cy-r*t, cx+r*t, cy+r*t], 30*t, fill=col + (255,))
    d.rounded_rectangle([cx-r, cy-r, cx+r, cy+r], 30, outline=(220, 234, 255), width=3)
    d.line([cx-26, cy-26, cx+26, cy+26], fill=(255, 255, 255), width=11)
    d.line([cx+26, cy-26, cx-26, cy+26], fill=(255, 255, 255), width=11)

def chrome(d, score="0", time_s="45.0", combo="×1", acc="100%", bar=1.0):
    """Header + HUD + arena frame, mirroring static/index.html."""
    glass(d, [110, 60, 1810, 205])
    face(d, 215, 138, 0.72)
    text(d, (310, 88), "Aura Arena", f(FONTB, 54))
    text(d, (312, 152), "45 seconds. Tap the orbs, skip the decoys, keep the combo.",
         f(FONT, 28), (165, 205, 255))
    d.rounded_rectangle([1430, 105, 1660, 165], 16, fill=(8, 30, 72, 220),
                        outline=(140, 190, 255), width=2)
    text(d, (1545, 118), "Booth 45s", f(FONT, 30), anchor="ma")
    d.rounded_rectangle([1685, 105, 1765, 165], 16, fill=(8, 30, 72, 220),
                        outline=(140, 190, 255), width=2)
    text(d, (1725, 118), "PL", f(FONTB, 30), anchor="ma")
    glass(d, [110, 225, 1810, 345])
    for i, (label, val) in enumerate([("SCORE", score), ("TIME", time_s),
                                      ("COMBO", combo), ("ACCURACY", acc)]):
        cx = 320 + i * 425
        text(d, (cx, 242), label, f(FONT, 24), (165, 205, 255), anchor="ma")
        text(d, (cx, 272), val, f(FONTB, 44), anchor="ma")
    d.rounded_rectangle([160, 322, 1760, 334], 6, fill=(255, 255, 255, 40))
    if bar > 0:
        d.rounded_rectangle([160, 322, 160 + 1600*bar, 334], 6, fill=(90, 165, 255, 255))
    glass(d, [110, 365, 1810, 965])
    for x in range(166, 1810, 56):
        d.line([(x, 365), (x, 965)], fill=(140, 190, 255, 16), width=1)
    for y in range(421, 965, 56):
        d.line([(110, y), (1810, y)], fill=(140, 190, 255, 16), width=1)
    text(d, (110, 992), "Paulina & Senpai", f(FONTB, 30), (125, 180, 255))
    text(d, (1810, 992), "Animated cards recreating the game flow — not a live screen recording.",
         f(FONT, 24), (140, 180, 230), anchor="ra")

def play_button(d, cx, cy, label="▶  Play"):
    d.rounded_rectangle([cx-190, cy-48, cx+190, cy+48], 48, fill=(0, 71, 171, 255),
                        outline=(156, 198, 255), width=3)
    text(d, (cx, cy-28), label, f(FONTB, 44), anchor="ma")

# --- Scene 1 / screenshot 1: start overlay ---
def scene_main():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    chrome(d)
    orb(d, 420, 560, 52); orb(d, 1500, 520, 52, "gold"); decoy(d, 1560, 790, 52)
    text(d, (960, 470), "Aura Arena", f(FONTB, 92), anchor="ma")
    text(d, (960, 585), "Cobalt orbs score. Gold orbs score triple.", f(FONT, 36),
         (220, 234, 255), anchor="ma")
    text(d, (960, 635), "Red decoys cost 150 and break your combo — let them fade.",
         f(FONT, 36), (220, 234, 255), anchor="ma")
    play_button(d, 960, 760)
    text(d, (960, 845), "Mouse, touch, or Tab + Enter. Space pauses.", f(FONT, 28),
         (165, 205, 255), anchor="ma")
    return img

# --- Scene 2: cobalt + gold orbs ---
def scene_orbs():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    chrome(d, score="1240", time_s="31.4", combo="×2 (7)", acc="100%", bar=0.70)
    orb(d, 480, 580, 68); orb(d, 960, 700, 68, "gold"); orb(d, 1420, 540, 68)
    text(d, (480, 455), "+260", f(FONTB, 42), (191, 224, 255), anchor="ma")
    text(d, (960, 575), "GOLD ×3", f(FONTB, 40), (255, 211, 77), anchor="ma")
    text(d, (960, 895), "Base points + speed bonus. Faster tap, more points.",
         f(FONT, 34), (190, 218, 255), anchor="ma")
    return img

# --- Scene 3: decoy + combo ---
def scene_decoy():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    chrome(d, score="2860", time_s="18.2", combo="×3 (12)", acc="92%", bar=0.40)
    orb(d, 460, 640, 68); decoy(d, 960, 600, 68); orb(d, 1460, 720, 68, "gold")
    text(d, (960, 465), "✕  −150 if tapped", f(FONTB, 42), (255, 160, 175), anchor="ma")
    text(d, (960, 895), "Ignoring a decoy is correct play. Combo: ×2 at 5, ×3 at 10, ×4 at 15.",
         f(FONT, 34), (190, 218, 255), anchor="ma")
    return img

# --- Scene 4 / screenshot 2: mid-game ---
def scene_gameplay():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    chrome(d, score="3420", time_s="12.7", combo="×3 (14)", acc="94%", bar=0.28)
    orb(d, 400, 540, 62); orb(d, 760, 780, 62, "gold")
    decoy(d, 1150, 560, 62); orb(d, 1520, 760, 62)
    text(d, (760, 660), "+980", f(FONTB, 44), (255, 211, 77), anchor="ma")
    text(d, (400, 425), "+390", f(FONTB, 40), (191, 224, 255), anchor="ma")
    return img

# --- Scene 5 / screenshot 3: result ---
def scene_result():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    chrome(d, score="4180", time_s="0.0", combo="×4 (16)", acc="93%", bar=0.0)
    text(d, (960, 430), "Aura Arena", f(FONTB, 76), anchor="ma")
    cells = [("SCORE", "4180"), ("GRADE", "A"), ("HITS", "31"),
             ("ACCURACY", "93%"), ("BEST COMBO", "16"), ("AVG REACTION", "412 ms")]
    for i, (label, val) in enumerate(cells):
        x = 250 + i * 245
        glass(d, [x, 560, x+225, 700], 20)
        text(d, (x+112, 585), label, f(FONT, 22), (165, 205, 255), anchor="ma")
        text(d, (x+112, 622), val, f(FONTB, 42), anchor="ma")
    play_button(d, 960, 810, "▶  Play again")
    text(d, (960, 895), "Grade S–D, accuracy and average reaction — instant bragging rights.",
         f(FONT, 32), (190, 218, 255), anchor="ma")
    return img

# --- Scene 6: closing ---
def scene_closing():
    img = bg(); d = ImageDraw.Draw(img, "RGBA")
    face(d, 960, 300, 1.5)
    text(d, (960, 500), "Aura Arena", f(FONTB, 84), anchor="ma")
    text(d, (960, 615), "45 seconds at the booth. No sign-up, no tracking,", f(FONT, 40),
         (190, 218, 255), anchor="ma")
    text(d, (960, 670), "best score stays on the device. PL / EN, mouse, touch, keyboard.",
         f(FONT, 40), (190, 218, 255), anchor="ma")
    text(d, (960, 780), "Zero dependencies · tests 14/14 · MIT", f(MONO, 34),
         (125, 180, 255), anchor="ma")
    text(d, (960, 880), "Built solo by Paulina & Senpai", f(FONTB, 40),
         (191, 224, 255), anchor="ma")
    text(d, (960, 985), "Animated cards recreating the game flow — not a live screen recording.",
         f(FONT, 26), (140, 180, 230), anchor="ma")
    return img

SCENES = [("01-main", scene_main), ("02-orbs", scene_orbs), ("03-decoy", scene_decoy),
          ("04-gameplay", scene_gameplay), ("05-result", scene_result),
          ("06-closing", scene_closing)]

if __name__ == "__main__":
    for name, fn in SCENES:
        p = os.path.join(OUT, f"scene-{name}.png")
        fn().save(p); print(p)
    scene_main().save(os.path.join(OUT, "screenshot-1-main.png"))
    scene_gameplay().save(os.path.join(OUT, "screenshot-2-gameplay.png"))
    scene_result().save(os.path.join(OUT, "screenshot-3-result.png"))
    print("done")
