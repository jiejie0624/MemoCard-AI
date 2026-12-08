"""Finish Chapter 4 of the MemoCard AI report.

Input : report/_source.docx  (a fresh copy of the live OneDrive report)
Output: report/CSIS3044_2026C_D250175B_v2.docx

Edits
  1. normalise the Figure 4.1 / 4.2 captions, and drop the caption fragment
     typed inside the Figure 4.2 image paragraph
  2. fix "Table 4.2" -> "Table 4.1" in section 4.3
  3. move the Table 4.1 caption above its table and centre it
  4. add 4.4 Activity Diagram, 4.5 System Architecture, 4.6 Summary with
     Figure 4.3 and Figure 4.4
  5. delete the empty page-break paragraphs that produced blank pages, and
     start References on a new page
  6. flag the TOC for refresh when Word opens the file

Edits are located by paragraph text, never by index; a missing anchor stops the
script rather than producing a half-edited document.
"""

import copy
import os

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt
from docx.text.paragraph import Paragraph

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "_source.docx")
OUT = os.path.join(BASE, "CSIS3044_2026C_D250175B_v2.docx")
FIG_ACTIVITY = os.path.join(BASE, "figures", "figure-4-3-activity.png")
FIG_ARCH = os.path.join(BASE, "figures", "figure-4-4-architecture.png")

DOC = None
BODY = None


def ptext(el):
    """Paragraph text as Word sees it (itertext() repeats it in this file)."""
    return Paragraph(el, DOC._body).text


def has_drawing(el):
    return bool(el.findall(".//" + qn("w:drawing")))


def paragraphs():
    return [c for c in BODY.iterchildren() if c.tag == qn("w:p")]


def style_of(el):
    pPr = el.find(qn("w:pPr"))
    if pPr is None:
        return None
    st = pPr.find(qn("w:pStyle"))
    return None if st is None else st.get(qn("w:val"))


def find(pred, what):
    for p in paragraphs():
        if pred(p):
            return p
    raise SystemExit(f"anchor not found: {what}")


def set_text(p_el, text):
    """Write `text` into the first text run and blank the remaining ones."""
    runs = [r for r in p_el.findall(qn("w:r")) if r.findall(qn("w:t"))]
    if not runs:
        raise SystemExit("paragraph has no text run to reuse")
    keep = runs[0]
    for r in runs:
        if r is not keep:
            for t in r.findall(qn("w:t")):
                r.remove(t)
    for t in keep.findall(qn("w:t")):
        keep.remove(t)
    t = OxmlElement("w:t")
    t.set(qn("xml:space"), "preserve")
    t.text = text
    keep.append(t)


def add_pPr_flag(p_el, tag):
    """Insert a paragraph property in schema order (after pStyle if present)."""
    pPr = p_el.find(qn("w:pPr"))
    if pPr is None:
        pPr = OxmlElement("w:pPr")
        p_el.insert(0, pPr)
    node = OxmlElement(tag)
    style = pPr.find(qn("w:pStyle"))
    if style is not None:
        style.addnext(node)
    else:
        pPr.insert(0, node)


def centre(p_el):
    pPr = p_el.find(qn("w:pPr"))
    if pPr is None:
        pPr = OxmlElement("w:pPr")
        p_el.insert(0, pPr)
    for jc in pPr.findall(qn("w:jc")):
        pPr.remove(jc)
    jc = OxmlElement("w:jc")
    jc.set(qn("w:val"), "center")
    pPr.append(jc)


def clone_paragraph(template, text):
    """Copy a paragraph's formatting, drop bookmarks/drawings, replace text."""
    el = copy.deepcopy(template)
    for tag in ("w:bookmarkStart", "w:bookmarkEnd", "w:commentRangeStart",
                "w:commentRangeEnd", "w:proofErr", "w:hyperlink"):
        for x in el.findall(qn(tag)):
            el.remove(x)
    for d in list(el.iter(qn("w:drawing"))):
        if d.getparent() is not None:
            d.getparent().remove(d)
    for jc in el.iter(qn("w:jc")):
        jc.getparent().remove(jc)
    set_text(el, text)
    return el


def main():
    global DOC, BODY

    DOC = Document(SRC)
    BODY = DOC.element.body

    cap41 = find(lambda p: ptext(p).strip().startswith("Figure 4.1")
                 and "use case" in ptext(p).lower()
                 and "presents" not in ptext(p), "Figure 4.1 caption")
    cap42 = find(lambda p: ptext(p).strip().startswith("Figure 4.2") and "ERD" in ptext(p),
                 "Figure 4.2 caption")
    img42 = next((p for p in paragraphs()
                  if has_drawing(p) and ptext(p).strip().startswith("Figure 4.2")), None)
    text43 = next((p for p in paragraphs() if "Table 4.2 lists every table" in ptext(p)), None)
    cap_tbl = find(lambda p: ptext(p).strip().startswith("Table 4.1:"), "Table 4.1 caption")
    refs = find(lambda p: style_of(p) == "Heading1" and ptext(p).strip() == "References",
                "References heading")
    template_body = find(lambda p: ptext(p).startswith("This chapter presents the design"),
                         "4.1 body paragraph")
    template_head = find(lambda p: style_of(p) == "Heading2"
                         and ptext(p).strip() == "4.3 Entity Relationship Diagram",
                         "4.3 heading")

    # ------------------------------------------------- 1. figure captions
    set_text(cap41, "Figure 4.1: Use Case Diagram of MemoCard AI")
    centre(cap41)
    set_text(cap42, "Figure 4.2: Entity Relationship Diagram of MemoCard AI")
    centre(cap42)

    if img42 is not None:
        for r in list(img42.findall(qn("w:r"))):
            if r.findall(qn("w:t")) and not r.findall(".//" + qn("w:drawing")):
                img42.remove(r)
        print("removed stray caption text inside the Figure 4.2 image paragraph")
    else:
        print("no stray caption inside the Figure 4.2 image paragraph (already clean)")

    # Figure 4.1's caption was 10 pt while every other caption is 11 pt
    for r in cap41.findall(qn("w:r")):
        rPr = r.find(qn("w:rPr"))
        if rPr is None:
            rPr = OxmlElement("w:rPr")
            r.insert(0, rPr)
        for tag in ("w:sz", "w:szCs"):
            node = rPr.find(qn(tag))
            if node is None:
                node = OxmlElement(tag)
                rPr.append(node)
            node.set(qn("w:val"), "22")

    # --------------------------------------------------- 2. table numbering
    if text43 is None:
        print("no 'Table 4.2' left in section 4.3 (already corrected)")
    else:
        replaced = False
        for t in text43.iter(qn("w:t")):
            if t.text and "Table 4.2" in t.text:
                t.text = t.text.replace("Table 4.2", "Table 4.1")
                replaced = True
        if not replaced:
            raise SystemExit("could not replace Table 4.2 inside a single run")
        print("fixed Table 4.2 -> Table 4.1")

    # ------------------------------------ 3. caption above the database table
    tbl = None
    sib = cap_tbl.getprevious()
    while sib is not None:
        if sib.tag == qn("w:tbl"):
            tbl = sib
            break
        sib = sib.getprevious()
    if tbl is None:
        raise SystemExit("database table not found above the Table 4.1 caption")
    set_text(cap_tbl, "Table 4.1: Database Schema of MemoCard AI")
    centre(cap_tbl)
    tbl.addprevious(cap_tbl)

    # rows must not break in the middle when the table crosses a page
    for tr in tbl.findall(qn("w:tr")):
        trPr = tr.find(qn("w:trPr"))
        if trPr is None:
            trPr = OxmlElement("w:trPr")
            tr.insert(0, trPr)
        if trPr.find(qn("w:cantSplit")) is None:
            trPr.insert(0, OxmlElement("w:cantSplit"))

    # the table spans two pages, so its header row must repeat
    first_row = tbl.find(qn("w:tr"))
    if first_row is not None:
        trPr = first_row.find(qn("w:trPr"))
        if trPr is None:
            trPr = OxmlElement("w:trPr")
            first_row.insert(0, trPr)
        if trPr.find(qn("w:tblHeader")) is None:
            trPr.append(OxmlElement("w:tblHeader"))

    # ------------------------------------------------------- 4. new content
    p44_1 = ("Figure 4.3 presents the activity diagram of the main workflow, which runs "
             "through three consecutive stages: document preparation, question answering "
             "and revision. In the first stage the student signs in and uploads a PDF, TXT "
             "or PPTX file; the backend extracts the text, splits it into chunks of about "
             "600 units with 80 units of overlap, generates a 384-dimension embedding for "
             "every chunk on the CPU, and stores the text and the vector together in the "
             "document_chunks table. The document is then marked as ready.")
    p44_2 = ("The second stage begins when the student asks a question. The question is "
             "embedded with the same model and compared with the chunks that belong to the "
             "documents attached to the session, and the six closest chunks are retrieved by "
             "cosine distance. If the session holds no processed material, the request is "
             "rejected and the student is asked to upload and process a document first, "
             "rather than answered from the model's general knowledge. Otherwise the chunks "
             "are numbered as sources, inserted into the prompt, and DeepSeek writes an "
             "answer that must cite those labels; only citations that match a retrieved "
             "chunk are stored with the message.")
    p44_3 = ("The third stage is the review loop. Cards whose next review date has passed are "
             "shown one at a time. The student recalls the answer, may ask the AI to check a "
             "written answer, and then rates the quality of the recall from 0 to 5. The SM-2 "
             "algorithm updates the ease factor, the interval and the repetition count, and "
             "the next review date is written back, so the card reappears in the calendar on "
             "the day it is due.")

    p45_1 = ("Figure 4.4 shows how the system is deployed. Three layers are separated, and two "
             "external services are reached over HTTPS.")
    p45_2 = ("The client layer is the React single-page application. It is built with Vite, "
             "served as a static site from Render's global content delivery network, and holds "
             "no business logic: every operation is a REST call under /api, and the session is "
             "carried by an HttpOnly cookie rather than by a token stored in the browser.")
    p45_3 = ("The application layer is a FastAPI web service, also hosted on Render, with one "
             "module for each functional area of the system. The process is stateless, because "
             "the session records are kept in the database, so Render can restart or replace "
             "the instance without signing anybody out. Document processing, retrieval, "
             "flashcard generation and SM-2 scheduling all run in this layer.")
    p45_4 = ("The data layer is a single Neon PostgreSQL database. Eleven relational tables hold "
             "users, documents, chat messages and flashcards, and the document_chunks table "
             "stores a 384-dimension vector next to the text of each chunk, indexed with HNSW "
             "cosine distance. Keeping the text and its vector in the same row means that "
             "retrieval is one SQL statement which filters by owner and document and orders by "
             "similarity, with no second store to synchronise.")
    p45_5 = ("Two services are external to this boundary. The DeepSeek API is called only to "
             "write answers and draft flashcards, and Vercel Blob holds the uploaded files "
             "because the filesystem of the Render instance is ephemeral. Neither service is a "
             "system of record: accounts, document metadata and learning history stay in "
             "PostgreSQL.")

    p46 = ("This chapter presented four design models of MemoCard AI. The use case diagram "
           "defined the behaviour visible to the student, the entity relationship diagram and "
           "Table 4.1 defined the schema of eleven tables, the activity diagram described the "
           "three stages of the workflow together with its two decision points, and the system "
           "architecture showed how the React client, the FastAPI service, the Neon database "
           "and the two external services are deployed. One principle runs through the four "
           "models: an answer may only be produced from the student's own material, and it is "
           "stored with references to the chunks it was built from. The next chapter describes "
           "how these designs were implemented.")

    def caption(text):
        return clone_paragraph(cap_tbl, text)

    def heading(text):
        return clone_paragraph(template_head, text)

    def body_para(text):
        return clone_paragraph(template_body, text)

    def picture(path):
        p = DOC.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.space_after = Pt(2)
        p.add_run().add_picture(path, width=Cm(15.9))
        el = p._p
        el.getparent().remove(el)
        return el

    h44 = heading("4.4 Activity Diagram")
    add_pPr_flag(h44, "w:pageBreakBefore")     # the figure fills a page

    new = [
        h44,
        picture(FIG_ACTIVITY),
        caption("Figure 4.3: Activity Diagram of MemoCard AI"),
        body_para(p44_1),
        body_para(p44_2),
        body_para(p44_3),
        heading("4.5 System Architecture"),
        body_para(p45_1),
        picture(FIG_ARCH),
        caption("Figure 4.4: System Architecture of MemoCard AI"),
        body_para(p45_2),
        body_para(p45_3),
        body_para(p45_4),
        body_para(p45_5),
        heading("4.6 Summary"),
        body_para(p46),
    ]
    for el in new:
        refs.addprevious(el)

    # ------------ 4b. drop empty paragraphs left between the table and 4.4
    dropped = 0
    prev = h44.getprevious()
    while prev is not None and prev.tag == qn("w:p") and not ptext(prev).strip() \
            and not has_drawing(prev):
        nxt = prev.getprevious()
        BODY.remove(prev)
        dropped += 1
        prev = nxt
    print(f"removed {dropped} empty paragraphs before 4.4")

    # -------------------------------------- 5. blank pages before References
    removed = 0
    prev = refs.getprevious()
    while prev is not None and prev.tag == qn("w:p") and not ptext(prev).strip() \
            and not has_drawing(prev):
        nxt = prev.getprevious()
        BODY.remove(prev)
        removed += 1
        prev = nxt
    print(f"removed {removed} empty paragraphs before References")
    add_pPr_flag(refs, "w:pageBreakBefore")

    # ------------------------------------------ 6. refresh fields when opened
    settings = DOC.settings.element
    if settings.find(qn("w:updateFields")) is None:
        uf = OxmlElement("w:updateFields")
        uf.set(qn("w:val"), "true")
        # CT_Settings requires updateFields immediately before hdrShapeDefaults
        anchor = settings.find(qn("w:hdrShapeDefaults"))
        if anchor is not None:
            anchor.addprevious(uf)
        else:
            settings.append(uf)

    DOC.save(OUT)
    print("saved", OUT)


if __name__ == "__main__":
    main()






