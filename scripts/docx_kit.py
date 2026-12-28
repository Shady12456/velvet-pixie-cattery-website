"""Shared Word build helpers for the Velvet Pixie documents.

Brand colours, type, the logo plate, running header/footer and a small renderer
for the draft markup held in `src/data/*.ts` (`## clause`, `- bullet`,
`> callout`, `| table |`). See `scripts/make-documents.py`.
"""

from __future__ import annotations

import re
import tempfile
from pathlib import Path

from PIL import Image
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "public/brand/velvet-pixie-logo.png"
OUT_DIR = ROOT / "public/documents"

BRAND = "Velvet Pixie Cattery"
DOMAIN = "velvetpixiecattery.com"
ADOPTIONS_EMAIL = "adoptions@velvetpixiecattery.com"

ESPRESSO = RGBColor(0x1E, 0x1B, 0x18)
ESPRESSO_MUTED = RGBColor(0x5A, 0x53, 0x4B)
PLUM = RGBColor(0x5C, 0x3D, 0x4E)
PLUM_DEEP = RGBColor(0x45, 0x2E, 0x3A)
GOLD_INK = RGBColor(0x8A, 0x6B, 0x3A)

HEADING_FONT = "Georgia"
BODY_FONT = "Calibri"

# Word writes run, paragraph and cell properties in a fixed order; anything
# inserted has to name the elements that must follow it.
AFTER_SPACING = (
    "w:w", "w:kern", "w:position", "w:sz", "w:szCs", "w:highlight", "w:u",
    "w:effect", "w:bdr", "w:shd", "w:fitText", "w:vertAlign", "w:rtl", "w:cs",
    "w:em", "w:lang", "w:eastAsianLayout", "w:specVanish", "w:oMath",
)
AFTER_PBDR = (
    "w:shd", "w:tabs", "w:suppressAutoHyphens", "w:kinsoku", "w:wordWrap",
    "w:overflowPunct", "w:topLinePunct", "w:autoSpaceDE", "w:autoSpaceDN",
    "w:bidi", "w:adjustRightInd", "w:snapToGrid", "w:spacing", "w:ind",
    "w:contextualSpacing", "w:mirrorIndents", "w:suppressOverlap", "w:jc",
    "w:textDirection", "w:textAlignment", "w:textboxTightWrap",
    "w:outlineLvl", "w:divId", "w:cnfStyle", "w:rPr", "w:sectPr", "w:pPrChange",
)
AFTER_TCPR = ("w:noWrap", "w:tcMar", "w:textDirection", "w:tcFitText", "w:vAlign", "w:hideMark")


def load_document_source(path: Path) -> dict[str, str]:
    """Read a `{ title, version, summary, body }` draft out of a data module."""
    text = path.read_text(encoding="utf-8")
    body = re.search(r"body:\s*`(.*)`", text, re.S)
    if body is None:
        raise SystemExit(f"could not find a document body in {path}")

    def field(name: str) -> str:
        match = re.search(rf'{name}:\s*"([^"]*)"', text)
        return match.group(1) if match else ""

    return {
        "title": field("title"),
        "version": field("version"),
        "subtitle": field("subtitle"),
        "summary": field("summary"),
        "body": body.group(1),
    }


def logo_on_white(width: int = 760) -> Path:
    """The logo ships on an ivory plate; a Word page is white, so flatten it."""
    image = Image.open(LOGO).convert("RGBA")
    image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    flat = Image.new("RGB", image.size, (255, 255, 255))
    flat.paste(image, (0, 0), image)
    path = Path(tempfile.gettempdir()) / "velvet-pixie-logo-print.png"
    flat.save(path, "PNG", optimize=True)
    return path


def style_run(run, *, font: str = BODY_FONT, size: float = 11, color: RGBColor = ESPRESSO,
              bold: bool = False, italic: bool = False, spacing: float | None = None):
    run.font.name = font
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.italic = italic
    run._element.rPr.rFonts.set(qn("w:eastAsia"), font)
    if spacing is not None:
        element = OxmlElement("w:spacing")
        element.set(qn("w:val"), str(int(spacing * 20)))
        run._element.rPr.insert_element_before(element, *AFTER_SPACING)
    return run


def add_text(paragraph, text: str, **kwargs):
    """Render **bold** inside a line of document text."""
    base_bold = kwargs.pop("bold", False)
    for chunk in re.split(r"(\*\*[^*]+\*\*)", text):
        if not chunk:
            continue
        if chunk.startswith("**") and chunk.endswith("**"):
            style_run(paragraph.add_run(chunk[2:-2]), bold=True, **kwargs)
        else:
            style_run(paragraph.add_run(chunk), bold=base_bold, **kwargs)


def rule(paragraph, color: str = "C6A77A", size: int = 6):
    borders = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), str(size))
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), color)
    borders.append(bottom)
    paragraph._p.get_or_add_pPr().insert_element_before(borders, *AFTER_PBDR)


def shade(cell, color: str):
    fill = OxmlElement("w:shd")
    fill.set(qn("w:val"), "clear")
    fill.set(qn("w:color"), "auto")
    fill.set(qn("w:fill"), color)
    cell._tc.get_or_add_tcPr().insert_element_before(fill, *AFTER_TCPR)


def cell_border(cell, edge: str, color: str, size: int = 12):
    properties = cell._tc.get_or_add_tcPr()
    borders = properties.find(qn("w:tcBorders"))
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        properties.insert_element_before(borders, *AFTER_TCPR)
    line = OxmlElement(f"w:{edge}")
    line.set(qn("w:val"), "single")
    line.set(qn("w:sz"), str(size))
    line.set(qn("w:space"), "0")
    line.set(qn("w:color"), color)
    borders.append(line)


def no_borders(cell):
    borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        line = OxmlElement(f"w:{edge}")
        line.set(qn("w:val"), "nil")
        borders.append(line)
    cell._tc.get_or_add_tcPr().insert_element_before(borders, *AFTER_TCPR)


def cell_padding(cell, points: float = 8):
    margins = OxmlElement("w:tcMar")
    for edge in ("top", "bottom", "left", "right"):
        node = OxmlElement(f"w:{edge}")
        node.set(qn("w:w"), str(int(points * 20)))
        node.set(qn("w:type"), "dxa")
        margins.append(node)
    cell._tc.get_or_add_tcPr().insert_element_before(
        margins, "w:textDirection", "w:tcFitText", "w:vAlign", "w:hideMark"
    )


def page_field(paragraph, instruction: str):
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), instruction)
    run = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    size = OxmlElement("w:sz")
    size.set(qn("w:val"), "16")
    rpr.append(size)
    run.append(rpr)
    field.append(run)
    paragraph._p.append(field)


def new_document() -> Document:
    document = Document()
    section = document.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.top_margin = Inches(0.9)
    section.bottom_margin = Inches(0.9)

    normal = document.styles["Normal"]
    normal.font.name = BODY_FONT
    normal.font.size = Pt(11)
    normal.font.color.rgb = ESPRESSO
    return document


def title_page(document, title: str, version: str, summary: str, *, subtitle: str | None = None):
    logo = document.add_paragraph()
    logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    logo.paragraph_format.space_after = Pt(14)
    logo.add_run().add_picture(str(logo_on_white()), width=Inches(2.0))

    meta = document.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta.paragraph_format.space_after = Pt(6)
    style_run(meta.add_run(title), font=HEADING_FONT, size=28, color=PLUM_DEEP)
    meta.add_run().add_break()
    style_run(meta.add_run(subtitle or f"Version {version}"), size=9, color=GOLD_INK, spacing=2)
    rule(meta, "C6A77A", 6)

    if summary:
        standfirst = document.add_paragraph()
        standfirst.paragraph_format.space_before = Pt(12)
        standfirst.paragraph_format.space_after = Pt(2)
        style_run(standfirst.add_run(summary), size=10.5, color=ESPRESSO_MUTED, italic=True)


def clause(document, text: str):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(13)
    paragraph.paragraph_format.space_after = Pt(4)
    paragraph.paragraph_format.keep_with_next = True
    style_run(paragraph.add_run(text), font=HEADING_FONT, size=13, color=PLUM, bold=True)


def body(document, text: str):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.line_spacing = 1.15
    add_text(paragraph, text)


def bullet(document, text: str):
    paragraph = document.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.left_indent = Inches(0.32)
    add_text(paragraph, text)


def callout(document, text: str):
    table = document.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = table.cell(0, 0)
    shade(cell, "F1EAE0")
    cell_border(cell, "left", "C6A77A", 18)
    cell_padding(cell, 10)
    paragraph = cell.paragraphs[0]
    paragraph.paragraph_format.space_after = Pt(0)
    add_text(paragraph, text, size=10.5, italic=True)


def pipe_table(document, rows: list[list[str]], widths: list[float], *,
               header: bool = True, shaded_first_column: bool = False):
    """Rows of already-split cells. Last column is right-aligned when numeric."""
    table = document.add_table(rows=len(rows), cols=len(widths))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row_index, row in enumerate(table.rows):
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        if all(not cell.strip() for cell in rows[row_index]):
            table.rows[row_index].height = Inches(0.38)
    for index, width in enumerate(widths):
        table.columns[index].width = Inches(width)

    money = [cell.strip().startswith(("[", "$")) for cell in rows[-1]]
    for row_index, row in enumerate(rows):
        for column, value in enumerate(row):
            cell = table.cell(row_index, column)
            cell.width = Inches(widths[column])
            cell_padding(cell, 4)
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            if money[column] and column == len(widths) - 1:
                paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            cell_border(cell, "bottom", "E4DBCF", 4)
            is_footer = row_index == len(rows) - 1 and len(rows) > 2 and money[column]
            if is_footer:
                cell_border(cell, "top", "5A534B", 6)
            if header and row_index == 0:
                add_text(paragraph, value, size=9, bold=True, spacing=0.4)
                shade(cell, "F1EAE0")
            elif is_footer:
                add_text(paragraph, value, size=9.5, bold=True)
            else:
                bold = shaded_first_column and column == 0
                add_text(paragraph, value, size=9.5, bold=bold)
                if shaded_first_column and column == 0:
                    shade(cell, "F1EAE0")
    return table


def render(document, body_text: str, *, signatories=("Breeder", "Adopter")):
    """Render the draft markup: headings, bullets, callouts, pipe tables."""
    lines = body_text.splitlines()
    index = 0
    while index < len(lines):
        line = lines[index].strip()
        if not line:
            index += 1
            continue
        if line.startswith("## "):
            clause(document, line[3:])
        elif line.startswith("- Breeder:") and "_" in line:
            signature_block(document, signatories)
            index += 1
            while index < len(lines) and re.match(r"- (Adopter|Buyer):", lines[index].strip()):
                index += 1
            continue
        elif line.startswith("- "):
            bullet(document, line[2:])
        elif line.startswith(">"):
            quoted = []
            while index < len(lines) and lines[index].strip().startswith(">"):
                quoted.append(lines[index].strip().lstrip(">").strip())
                index += 1
            callout(document, " ".join(quoted))
            index -= 1
        elif line.startswith("|"):
            rows: list[list[str]] = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                cells = [cell.strip() for cell in lines[index].strip().strip("|").split("|")]
                if not all(set(cell) <= set("-: ") and cell for cell in cells):
                    rows.append(cells)
                index += 1
            pipe_table(document, rows, table_widths(rows))
            index -= 1
        else:
            body(document, line)
        index += 1


def table_widths(rows: list[list[str]]) -> list[float]:
    columns = len(rows[0])
    if columns == 2 and rows[0][-1].strip().lower() in {"amount", "fee", "total", "balance"}:
        return [4.3, 2.2]
    return [6.5 / columns] * columns


def signature_block(document, signatories=("Breeder", "Adopter")):
    table = document.add_table(rows=2, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for column, label in enumerate(signatories):
        cell = table.cell(0, column)
        paragraph = cell.paragraphs[0]
        paragraph.paragraph_format.space_before = Pt(20)
        style_run(paragraph.add_run(" "), size=10)
        rule(paragraph, "5A534B", 4)
        style_run(cell.add_paragraph().add_run(f"{label} signature"), size=8.5, color=ESPRESSO_MUTED)

        cell = table.cell(1, column)
        paragraph = cell.paragraphs[0]
        paragraph.paragraph_format.space_before = Pt(14)
        style_run(paragraph.add_run(" "), size=10)
        rule(paragraph, "5A534B", 4)
        style_run(cell.add_paragraph().add_run("Printed name and date"), size=8.5, color=ESPRESSO_MUTED)


def furniture(document, header_text: str):
    section = document.sections[0]
    section.different_first_page_header_footer = True

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    style_run(header.add_run(header_text), size=8, color=ESPRESSO_MUTED, spacing=0.6)

    for footer in (section.footer, section.first_page_footer):
        # A borderless table beats a right tab here: tab stops at the exact text
        # edge are handled differently by Word and LibreOffice.
        table = footer.add_table(rows=1, cols=2, width=Inches(6.5))
        table.autofit = False
        table.columns[0].width = Inches(4.4)
        table.columns[1].width = Inches(2.1)
        left, right = table.cell(0, 0).paragraphs[0], table.cell(0, 1).paragraphs[0]
        right.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        style_run(left.add_run(f"{BRAND} · {DOMAIN}"), size=8, color=ESPRESSO_MUTED, spacing=0.6)
        style_run(right.add_run("Page "), size=8, color=ESPRESSO_MUTED)
        page_field(right, "PAGE")
        style_run(right.add_run(" of "), size=8, color=ESPRESSO_MUTED)
        page_field(right, "NUMPAGES")
        for cell in (table.cell(0, 0), table.cell(0, 1)):
            cell_padding(cell, 0)
            no_borders(cell)


def save(document, filename: str, *, title: str, version: str, subject: str) -> Path:
    document.core_properties.title = title
    document.core_properties.author = BRAND
    document.core_properties.subject = subject
    document.core_properties.comments = f"{BRAND} · {DOMAIN}"
    document.core_properties.keywords = "Devon Rex, Sphynx, New Jersey, Velvet Pixie Cattery"
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    target = OUT_DIR / filename
    document.save(target)
    return target
