"""Draw Figure 4.3 (activity diagram) and Figure 4.4 (system architecture).

Style intentionally mirrors docs/figures/figure-4-1-use-case.png:
Segoe UI, cool grey-blue outline (74,90,107), near-white panel fill,
dark ink text, muted labels.
"""

import math
import os

from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.abspath(__file__))
FIG = os.path.join(BASE, "figures")
os.makedirs(FIG, exist_ok=True)

BORDER = (74, 90, 107)
INK = (24, 30, 38)
MUTED = (95, 106, 119)
BAND = (235, 240, 246)


def font(size, bold=False):
    candidates = ([r"C:\Windows\Fonts\segoeuib.ttf"] if bold
                  else [r"C:\Windows\Fonts\segoeui.ttf"])
    candidates += ([r"C:\Windows\Fonts\arialbd.ttf"] if bold
                   else [r"C:\Windows\Fonts\arial.ttf"])
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def centered_block(d, cx, cy, text, f, fill=INK, line_gap=1.3):
    lines = text.split("\n")
    step = f.size * line_gap
    y0 = cy - (len(lines) - 1) * step / 2
    for i, ln in enumerate(lines):
        d.text((cx, y0 + i * step), ln, font=f, fill=fill, anchor="mm")


def label(d, xy, text, f, anchor="mm", fill=MUTED):
    """Text with a white plate behind it so it can sit over a connector."""
    lines = text.split("\n")
    step = f.size * 1.3
    widths = [d.textlength(ln, font=f) for ln in lines]
    w = max(widths)
    h = step * len(lines)
    x, y = xy
    # anchor handling for the plate
    if anchor[0] == "m":
        x0 = x - w / 2
    elif anchor[0] == "l":
        x0 = x
    else:
        x0 = x - w
    if anchor[1] == "m":
        y0 = y - h / 2
    elif anchor[1] == "t":
        y0 = y
    else:
        y0 = y - h
    pad = 6
    d.rectangle([x0 - pad, y0 - pad, x0 + w + pad, y0 + h + pad], fill="white")
    for i, ln in enumerate(lines):
        d.text((x0 + w / 2, y0 + step * (i + 0.5)), ln, font=f, fill=fill, anchor="mm")


def line_arrow(d, p1, p2, color=BORDER, width=3, head=15):
    x1, y1 = p1
    x2, y2 = p2
    dist = math.hypot(x2 - x1, y2 - y1)
    if dist < 1:
        return
    ux, uy = (x2 - x1) / dist, (y2 - y1) / dist
    bx, by = x2 - ux * head, y2 - uy * head
    d.line([(x1, y1), (bx, by)], fill=color, width=width)
    px, py = -uy, ux
    d.polygon([(x2, y2),
               (bx + px * head * 0.52, by + py * head * 0.52),
               (bx - px * head * 0.52, by - py * head * 0.52)], fill=color)


def polyline_arrow(d, points, color=BORDER, width=3, head=15):
    for a, b in zip(points[:-2], points[1:-1]):
        d.line([a, b], fill=color, width=width)
    line_arrow(d, points[-2], points[-1], color, width, head)


# ---------------------------------------------------------------- figure 4.3
def figure_activity():
    F_BOX = font(31)
    F_DIA = font(26)
    F_LBL = font(23)
    F_NOTE = font(25)

    spine, side = 620, 1350
    bw, bh = 760, 86
    dw, dh = 430, 136
    pitch, dia_pitch = 118, 152

    steps = [
        ("start", ""),
        ("act", "Sign in or register"),
        ("act", "Upload study material (PDF, TXT or PPTX)"),
        ("act", "Extract the text, split it into 600-unit chunks\nand embed each chunk locally (384 dimensions)"),
        ("act", "Store the chunks and their vectors in pgvector"),
        ("act", "Ask a question about the material"),
        ("act", "Embed the question and retrieve the six\nnearest chunks"),
        ("dia", "Ready material\navailable?"),
        ("act", "Build a prompt from numbered sources;\nDeepSeek writes the answer"),
        ("act", "Show the answer with numbered citations"),
        ("dia", "Create\nflashcards?"),
        ("act", "DeepSeek drafts question–answer pairs"),
        ("act", "Student edits and saves the cards"),
        ("act", "Open the cards that are due today"),
        ("act", "Answer from memory and rate recall 0–5"),
        ("act", "SM-2 sets the next interval and the card\nis added to the revision calendar"),
        ("end", ""),
    ]

    ys = []
    y = 55
    for kind, _ in steps:
        ys.append(y)
        y += dia_pitch if kind == "dia" else pitch

    H = ys[-1] + 60
    img = Image.new("RGB", (1700, H), "white")
    d = ImageDraw.Draw(img)

    for (kind, text), yy in zip(steps, ys):
        if kind == "start":
            d.ellipse([spine - 19, yy - 19, spine + 19, yy + 19], fill=INK, outline=INK)
        elif kind == "end":
            d.ellipse([spine - 25, yy - 25, spine + 25, yy + 25], fill="white", outline=INK, width=3)
            d.ellipse([spine - 13, yy - 13, spine + 13, yy + 13], fill=INK, outline=INK)
        elif kind == "act":
            d.rounded_rectangle([spine - bw / 2, yy - bh / 2, spine + bw / 2, yy + bh / 2],
                                radius=14, fill="white", outline=BORDER, width=3)
            centered_block(d, spine, yy, text, F_BOX)
        else:
            d.polygon([(spine, yy - dh / 2), (spine + dw / 2, yy),
                       (spine, yy + dh / 2), (spine - dw / 2, yy)],
                      fill="white", outline=BORDER, width=3)
            centered_block(d, spine, yy, text, F_DIA)

    # vertical transitions (skipped when leaving a decision)
    for i in range(len(steps) - 1):
        k1, k2 = steps[i][0], steps[i + 1][0]
        if k1 == "dia":
            continue
        top = 19 if k1 == "start" else bh / 2
        bottom = 25 if k2 == "end" else (dh / 2 if k2 == "dia" else bh / 2)
        line_arrow(d, (spine, ys[i] + top), (spine, ys[i + 1] - bottom))

    # decision 1: no relevant context -> inform the user and stop
    y1 = ys[7]
    sbw = 560
    d.rounded_rectangle([side - sbw / 2, y1 - bh / 2, side + sbw / 2, y1 + bh / 2],
                        radius=14, fill="white", outline=BORDER, width=3)
    centered_block(d, side, y1, "Ask the student to upload and\nprocess a document first", F_BOX)
    line_arrow(d, (spine + dw / 2, y1), (side - sbw / 2, y1))
    label(d, ((spine + dw / 2 + side - sbw / 2) / 2, y1 - 24), "no", F_LBL)
    label(d, (spine + 22, y1 + dh / 2 + 9), "yes", F_LBL, anchor="lm")

    d.ellipse([side - 25, y1 + 170 - 25, side + 25, y1 + 170 + 25], fill="white", outline=INK, width=3)
    d.ellipse([side - 13, y1 + 170 - 13, side + 13, y1 + 170 + 13], fill=INK, outline=INK)
    line_arrow(d, (side, y1 + bh / 2), (side, y1 + 170 - 25))

    # decision 2: no flashcards -> stop
    y2 = ys[10]
    line_arrow(d, (spine + dw / 2, y2), (side - 25, y2))
    label(d, ((spine + dw / 2 + side - 25) / 2, y2 - 24), "no", F_LBL)
    label(d, (spine + 22, y2 + dh / 2 + 9), "yes", F_LBL, anchor="lm")
    d.ellipse([side - 25, y2 - 25, side + 25, y2 + 25], fill="white", outline=INK, width=3)
    d.ellipse([side - 13, y2 - 13, side + 13, y2 + 13], fill=INK, outline=INK)


    out = os.path.join(FIG, "figure-4-3-activity.png")
    img.save(out, "PNG", optimize=True)
    print("saved", out, img.size)


# ---------------------------------------------------------------- figure 4.4
def figure_architecture():
    W, H = 1700, 1120
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)

    F_TITLE = font(30, True)
    F_BODY = font(26)
    F_SMALL = font(22)
    F_CHIP = font(21, True)
    F_LBL = font(22)

    left, right = 60, 1100
    ex_l, ex_r = 1250, 1660

    def band(y1, y2, title):
        d.rounded_rectangle([left, y1, right, y2], radius=16, fill=BAND, outline=BORDER, width=3)
        d.text((left + 26, y1 + 28), title, font=F_TITLE, fill=INK, anchor="lm")

    # ---- client
    band(50, 290, "Client layer")
    d.rounded_rectangle([left + 28, 104, right - 28, 196], radius=12, fill="white", outline=BORDER, width=3)
    centered_block(d, (left + right) / 2, 136, "React 19 single-page application (Vite build)", F_BODY)
    centered_block(d, (left + right) / 2, 172, "desktop and mobile browser, responsive layout", F_SMALL, MUTED)
    d.text((left + 26, 238), "Served as a static site by the Render global CDN", font=F_SMALL, fill=MUTED, anchor="lm")
    d.text((left + 26, 270), "no business logic runs in the browser", font=F_SMALL, fill=MUTED, anchor="lm")

    # ---- application
    band(360, 700, "Application layer  ·  Render web service (FastAPI, 512 MB)")
    chips = ["Auth", "Documents", "RAG chat", "Flashcards", "SM-2 review", "Calendar", "Analytics"]
    cw, ch, gap = 132, 72, 10
    total = len(chips) * cw + (len(chips) - 1) * gap
    x = (left + right) / 2 - total / 2
    for i, name in enumerate(chips):
        x0 = x + i * (cw + gap)
        d.rounded_rectangle([x0, 452, x0 + cw, 452 + ch], radius=10, fill="white", outline=BORDER, width=2)
        centered_block(d, x0 + cw / 2, 452 + ch / 2, name, F_CHIP)
    centered_block(d, (left + right) / 2, 572,
                   "REST endpoints under /api  ·  Argon2id password hashing", F_BODY)
    centered_block(d, (left + right) / 2, 614,
                   "stateless process: session state lives in the database", F_SMALL, MUTED)
    centered_block(d, (left + right) / 2, 652,
                   "text extraction · chunking · local embedding · retrieval · SM-2", F_SMALL, MUTED)

    # ---- data
    band(770, 1060, "Data layer  ·  Neon PostgreSQL")
    lx1, lx2 = left + 28, 560
    rx1, rx2 = 580, right - 28
    d.rounded_rectangle([lx1, 830, lx2, 980], radius=12, fill="white", outline=BORDER, width=3)
    centered_block(d, (lx1 + lx2) / 2, 872, "11 relational tables", F_BODY)
    centered_block(d, (lx1 + lx2) / 2, 922,
                   "users · auth_sessions · documents\ndocument_chunks · chat_sessions · flashcards …",
                   font(21), MUTED)
    d.rounded_rectangle([rx1, 830, rx2, 980], radius=12, fill="white", outline=BORDER, width=3)
    centered_block(d, (rx1 + rx2) / 2, 872, "pgvector column", F_BODY)
    centered_block(d, (rx1 + rx2) / 2, 922,
                   "embedding vector(384)\nHNSW cosine index", font(21), MUTED)
    d.text((left + 26, 1014), "One store: a retrieval query filters by owner and document and ranks",
           font=F_SMALL, fill=MUTED, anchor="lm")
    d.text((left + 26, 1042), "by cosine distance in the same SQL statement.", font=F_SMALL, fill=MUTED, anchor="lm")

    # ---- external services
    def external(y1, y2, title, sub):
        d.rounded_rectangle([ex_l, y1, ex_r, y2], radius=14, fill="white", outline=BORDER, width=3)
        d.text(((ex_l + ex_r) / 2, y1 + 36), title, font=font(27, True), fill=INK, anchor="mm")
        centered_block(d, (ex_l + ex_r) / 2, y2 - 40, sub, F_SMALL, MUTED)

    external(250, 410, "DeepSeek API", "chat completions\nanswers and flashcard drafts")
    external(800, 960, "Vercel Blob", "private object storage\noriginal PDF, TXT and PPTX files")

    # ---- layer links
    mid = (left + right) / 2
    line_arrow(d, (mid - 240, 290), (mid - 240, 360))
    line_arrow(d, (mid + 240, 360), (mid + 240, 290))
    label(d, (mid, 325), "HTTPS  ·  REST  ·  HttpOnly session cookie", F_LBL)

    line_arrow(d, (mid - 240, 700), (mid - 240, 770))
    line_arrow(d, (mid + 240, 770), (mid + 240, 700))
    label(d, (mid, 735), "SQL over TLS  ·  pooled connections", F_LBL)

    # ---- external links (labels placed in the gap, off the connector)
    polyline_arrow(d, [(right, 430), (1200, 430), (1200, 344), (ex_l, 344)])
    label(d, (right + 16, 410), "HTTPS", F_LBL, anchor="lm")

    polyline_arrow(d, [(right, 640), (1200, 640), (1200, 856), (ex_l, 856)])
    label(d, (right + 16, 618), "upload / download", F_LBL, anchor="lm")

    out = os.path.join(FIG, "figure-4-4-architecture.png")
    img.save(out, "PNG", optimize=True)
    print("saved", out, img.size)


if __name__ == "__main__":
    figure_activity()
    figure_architecture()


