#!/usr/bin/env python3
"""Build the Word documents the breeder hands out.

Three files, all generated from the drafts in `src/data/` so they cannot drift
from the site:

    public/documents/velvet-pixie-adoption-contract-v1.0.docx
    public/documents/velvet-pixie-breeding-rights-agreement-v1.0.docx
    public/documents/velvet-pixie-invoice-v1.0.docx

Run after changing any of the drafts:

    python3 scripts/make-documents.py           # all three
    python3 scripts/make-documents.py invoice   # one of them
"""

from __future__ import annotations

import sys

from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.shared import Inches

from docx_kit import (
    BRAND,
    ESPRESSO_MUTED,
    HEADING_FONT,
    PLUM_DEEP,
    ROOT,
    cell_padding,
    furniture,
    load_document_source,
    new_document,
    render,
    save,
    shade,
    style_run,
    title_page,
)

DATA = ROOT / "src/data"


def adoption_contract() -> str:
    draft = load_document_source(DATA / "contract.ts")
    document = new_document()
    title_page(document, "Adoption Contract", draft["version"], draft["summary"])
    render(document, draft["body"], signatories=("Breeder", "Adopter"))
    schedule_a(document)
    furniture(document, f"{BRAND} Adoption Contract · Version {draft['version']}")
    path = save(
        document,
        f"velvet-pixie-adoption-contract-v{draft['version']}.docx",
        title=draft["title"],
        version=draft["version"],
        subject=f"Adoption contract, version {draft['version']}",
    )
    return str(path)


def schedule_a(document):
    document.add_page_break()
    heading = document.add_paragraph()
    heading.paragraph_format.space_after = 4
    style_run(heading.add_run("Schedule A"), font=HEADING_FONT, size=16, color=PLUM_DEEP, bold=True)
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = 14
    style_run(
        paragraph.add_run(
            "The health record that accompanies this contract. The breeder completes it before "
            "pickup, and both parties keep a copy with the signed agreement."
        ),
        size=10, color=ESPRESSO_MUTED, italic=True,
    )

    rows = [
        "Vaccinations (type and date)",
        "Deworming (product and date)",
        "FeLV / FIV test (date and result)",
        "Cardiac ultrasound, sire (date and result)",
        "Cardiac ultrasound, dam (date and result)",
        "DNA panels (panel, date and result)",
        "Microchip number",
        "Spay / neuter confirmation (date)",
        "Notes",
    ]
    table = document.add_table(rows=len(rows), cols=2)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.columns[0].width = Inches(2.55)
    table.columns[1].width = Inches(3.95)
    for index, label in enumerate(rows):
        table.rows[index].height = Inches(0.52)
        left = table.cell(index, 0)
        shade(left, "F1EAE0")
        cell_padding(left, 7)
        style_run(left.paragraphs[0].add_run(label), size=9.5, bold=True)
        right = table.cell(index, 1)
        cell_padding(right, 7)
        style_run(right.paragraphs[0].add_run(" "), size=9.5)


def breeding_agreement() -> str:
    draft = load_document_source(DATA / "breeding-contract.ts")
    document = new_document()
    title_page(
        document,
        draft["title"].replace(BRAND, "").strip(),
        draft["version"],
        draft["summary"],
    )
    render(document, draft["body"], signatories=("Breeder", "Buyer"))
    furniture(document, f"{BRAND} Breeding Rights Agreement · Version {draft['version']}")
    path = save(
        document,
        f"velvet-pixie-breeding-rights-agreement-v{draft['version']}.docx",
        title=draft["title"],
        version=draft["version"],
        subject=f"Breeding rights agreement, version {draft['version']}",
    )
    return str(path)


def invoice() -> str:
    draft = load_document_source(DATA / "invoice.ts")
    document = new_document()
    title_page(
        document,
        draft["title"],
        draft["version"],
        draft["summary"],
        subtitle=draft["subtitle"] or f"Version {draft['version']}",
    )
    render(document, draft["body"])
    furniture(document, f"{BRAND} · {draft['title']}")
    path = save(
        document,
        f"velvet-pixie-invoice-v{draft['version']}.docx",
        title=f"{BRAND} Invoice",
        version=draft["version"],
        subject="Adoption placement invoice template",
    )
    return str(path)


BUILDERS = {
    "contract": adoption_contract,
    "breeding": breeding_agreement,
    "invoice": invoice,
}


if __name__ == "__main__":
    wanted = sys.argv[1:] or list(BUILDERS)
    unknown = [name for name in wanted if name not in BUILDERS]
    if unknown:
        raise SystemExit(f"unknown document: {', '.join(unknown)} (use {', '.join(BUILDERS)})")
    for name in wanted:
        print(BUILDERS[name]())
