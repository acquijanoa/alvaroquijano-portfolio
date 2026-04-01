#!/usr/bin/env python3
"""
Extract text from PDF files into structured JSON for use by agents, RAG, or tooling.

Example:
  .venv/bin/python scripts/pdf_to_json.py docs/Quijano_Alvaro_CV.pdf
  .venv/bin/python scripts/pdf_to_json.py docs/*.pdf --out-dir docs/context
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path


SCHEMA_VERSION = "1.0"


def sha256_file(path: Path, chunk: int = 65536) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while True:
            b = f.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def normalize_whitespace(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def split_paragraphs(text: str) -> list[str]:
    parts = re.split(r"\n\s*\n+", text)
    return [p.strip() for p in parts if p.strip()]


def page_for_offset(pages: list[dict], offset: int) -> int | None:
    """Map a character offset in full_text to a 1-based page number."""
    pos = 0
    for p in pages:
        block = p["text"]
        if pos <= offset < pos + len(block):
            return int(p["page_number"])
        pos += len(block) + 2  # "\n\n" between pages
    return int(pages[-1]["page_number"]) if pages else None


def paragraphs_with_pages(pages: list[dict], full_text: str) -> list[dict]:
    paras = split_paragraphs(full_text)
    out: list[dict] = []
    pos = 0
    for para in paras:
        idx = full_text.find(para, pos)
        if idx < 0:
            idx = full_text.find(para)
        if idx < 0:
            page_num = None
        else:
            page_num = page_for_offset(pages, idx)
            pos = idx + len(para)
        out.append({"text": para, "page_number": page_num})
    return out


def to_relative_path(path: Path) -> str:
    try:
        return path.relative_to(Path.cwd()).as_posix()
    except ValueError:
        return path.as_posix()


def extract_pdf(path: Path) -> dict:
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    page_entries: list[dict] = []
    for i, page in enumerate(reader.pages):
        raw = page.extract_text() or ""
        text = normalize_whitespace(raw)
        page_entries.append(
            {
                "page_number": i + 1,
                "text": text,
                "character_count": len(text),
            }
        )

    full_text = "\n\n".join(p["text"] for p in page_entries if p["text"])
    full_text = normalize_whitespace(full_text)
    words = full_text.split()
    lines = [ln for ln in full_text.split("\n") if ln.strip()]

    rel = to_relative_path(path)
    title = path.stem

    return {
        "schema_version": SCHEMA_VERSION,
        "document": {
            "source_path": rel,
            "title": title,
            "extracted_at": datetime.now(timezone.utc).isoformat(),
            "sha256": sha256_file(path),
            "file_size_bytes": path.stat().st_size,
            "page_count": len(page_entries),
            "stats": {
                "character_count": len(full_text),
                "word_count": len(words),
                "line_count": len(lines),
            },
        },
        "pages": page_entries,
        "full_text": full_text,
        "paragraphs": paragraphs_with_pages(page_entries, full_text),
        "for_agents": {
            "intent": "Structured text extracted from a PDF for assistants, agents, and retrieval workflows.",
            "recommended_usage": (
                "Prefer `paragraphs` with `page_number` for quoted answers; use `full_text` for embedding or "
                "semantic search; cite `document.source_path` and `page_number` when precision matters."
            ),
            "limitations": (
                "PDF text extraction can garble symbols, ligatures, or layout-heavy content. Verify names, numbers, "
                "and dates against the original PDF when accuracy is critical."
            ),
        },
    }


def default_out_path(pdf: Path, out_dir: Path) -> Path:
    return out_dir / f"{pdf.stem}.json"


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert PDFs to agent-oriented JSON context files.")
    parser.add_argument(
        "pdfs",
        nargs="+",
        type=Path,
        help="One or more PDF files",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path("docs/context"),
        help="Directory for JSON output (default: docs/context)",
    )
    parser.add_argument(
        "--stdout",
        action="store_true",
        help="Print JSON to stdout instead of writing files (first PDF only)",
    )
    args = parser.parse_args()

    try:
        import pypdf  # noqa: F401
    except ImportError:
        print("Missing dependency: install with `pip install -r requirements.txt`", file=sys.stderr)
        return 1

    args.out_dir.mkdir(parents=True, exist_ok=True)

    for pdf in args.pdfs:
        pdf = pdf.resolve()
        if not pdf.is_file():
            print(f"Not a file: {pdf}", file=sys.stderr)
            return 1
        if pdf.suffix.lower() != ".pdf":
            print(f"Skipping non-PDF: {pdf}", file=sys.stderr)
            continue

        payload = extract_pdf(pdf)

        if args.stdout:
            json.dump(payload, sys.stdout, ensure_ascii=False, indent=2)
            sys.stdout.write("\n")
            return 0

        out_path = default_out_path(pdf, args.out_dir)
        out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote {out_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
