import math, os
from PIL import Image, ImageDraw, ImageFont

OUT = r"C:\Users\ngjun\Downloads\Memocard AI\docs\figures\figure-4-1-use-case.png"

def font(size, bold=False):
    for c in ([r"C:\Windows\Fonts\segoeuib.ttf"] if bold else [r"C:\Windows\Fonts\segoeui.ttf"]) + \
             ([r"C:\Windows\Fonts\arialbd.ttf"] if bold else [r"C:\Windows\Fonts\arial.ttf"]):
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()

W, H = 1680, 1250
img = Image.new("RGB", (W, H), "white")
d = ImageDraw.Draw(img)

BORDER, FILL = (74, 90, 107), (247, 249, 252)
INK, MUTED = (24, 30, 38), (95, 106, 119)
F_UC, F_ACT, F_REL, F_TITLE = font(18), font(20, True), font(14), font(22, True)

def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def use_case(cx, cy, text, w=340, h=84):
    d.ellipse([cx-w/2, cy-h/2, cx+w/2, cy+h/2], fill="white", outline=BORDER, width=3)
    lines = wrap(text, F_UC, w*0.76)
    lh = 21
    y0 = cy - (len(lines)-1)*lh/2
    for i, ln in enumerate(lines):
        d.text((cx, y0 + i*lh), ln, font=F_UC, fill=INK, anchor="mm")

def edge(cx, cy, w, h, tx, ty):
    dx, dy = tx-cx, ty-cy
    a, b = w/2, h/2
    t = 1.0 / math.sqrt((dx/a)**2 + (dy/b)**2)
    return (cx + dx*t, cy + dy*t)

def dashed(p1, p2, fill=BORDER, width=2, dash=9, gap=7):
    x1, y1 = p1; x2, y2 = p2
    dist = math.hypot(x2-x1, y2-y1)
    if dist == 0: return
    ux, uy = (x2-x1)/dist, (y2-y1)/dist
    t = 0
    while t < dist:
        e = min(t + dash, dist)
        d.line([(x1+ux*t, y1+uy*t), (x1+ux*e, y1+uy*e)], fill=fill, width=width)
        t = e + gap

def arrow(p, u, color=BORDER, size=11):
    ux, uy = u
    px, py = -uy, ux
    d.polygon([p, (p[0]-ux*size+px*size*0.55, p[1]-uy*size+py*size*0.55),
                  (p[0]-ux*size-px*size*0.55, p[1]-uy*size-py*size*0.55)], fill=color)

def relation(src, dst, label, lx=0, ly=-15):
    p1 = edge(src[0], src[1], 340, 84, dst[0], dst[1])
    p2 = edge(dst[0], dst[1], 340, 84, src[0], src[1])
    dashed(p1, p2)
    n = math.hypot(p2[0]-p1[0], p2[1]-p1[1])
    arrow(p2, ((p2[0]-p1[0])/n, (p2[1]-p1[1])/n))
    d.text(((p1[0]+p2[0])/2 + lx, (p1[1]+p2[1])/2 + ly), label, font=F_REL, fill=MUTED, anchor="mm")

def actor(x, y, label, sub=""):
    d.ellipse([x-15, y-72, x+15, y-42], outline=INK, width=3)
    d.line([(x, y-42), (x, y+2)], fill=INK, width=3)
    d.line([(x-28, y-24), (x+28, y-24)], fill=INK, width=3)
    d.line([(x, y+2), (x-22, y+42)], fill=INK, width=3)
    d.line([(x, y+2), (x+22, y+42)], fill=INK, width=3)
    d.text((x, y+64), label, font=F_ACT, fill=INK, anchor="mm")
    if sub:
        d.text((x, y+88), sub, font=F_REL, fill=MUTED, anchor="mm")

d.rounded_rectangle([250, 62, 1330, 1160], radius=14, outline=BORDER, width=3, fill=FILL)
d.text((276, 96), "MemoCard AI", font=F_TITLE, fill=INK, anchor="lm")

L, R = 600, 1105
Y0, STEP = 130, 96
rows = [Y0 + i*STEP for i in range(11)]

left = [
    ("Register / Sign in", rows[0]),
    ("Manage profile", rows[1]),
    ("Upload document", rows[2]),
    ("Delete document", rows[3]),
    ("Ask question", rows[4]),
    ("New / delete chat session", rows[5]),
    ("Generate flashcards", rows[6]),
    ("Edit / delete flashcard", rows[7]),
    ("Review flashcards", rows[8]),
    ("View revision calendar", rows[9]),
    ("View learning statistics", rows[10]),
]
right = [
    ("Process document (extract, chunk, embed)", rows[2]),
    ("Retrieve relevant chunks", rows[4]),
    ("Generate answer with LLM", rows[5]),
    ("Draft flashcards with LLM", rows[6]),
    ("Check answer with AI", rows[8]),
    ("Schedule next review (SM-2)", rows[9]),
]

for t, y in left:
    use_case(L, y, t)
for t, y in right:
    use_case(R, y, t)

# straight associations drawn on top, ending exactly on the ellipse outline
HAND = (150, 600)
for _, y in left:
    d.line([HAND, (L - 170, y)], fill=BORDER, width=2)

actor(120, 600, "Student", "«actor»")
actor(1520, 760, "DeepSeek API", "«external system»")

for y in (rows[5], rows[6], rows[8]):
    d.line([(1520, 740), (R + 170, y)], fill=BORDER, width=2)

relation((L, rows[2]), (R, rows[2]), "«include»")
relation((L, rows[4]), (R, rows[4]), "«include»")
relation((L, rows[4]), (R, rows[5]), "«include»", lx=8)
relation((L, rows[6]), (R, rows[6]), "«include»")
relation((R, rows[8]), (L, rows[8]), "«extend»")
relation((L, rows[8]), (R, rows[9]), "«include»", lx=8)

img.save(OUT, "PNG", optimize=True)
print("saved", OUT, img.size)

