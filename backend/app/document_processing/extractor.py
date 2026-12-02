from typing import List, Dict, Any
import fitz  # PyMuPDF
from app.document_processing.cleaner import clean_text

class PDFExtractionResult:
    def __init__(self, total_pages: int, pages: List[Dict[str, Any]], full_text: str):
        self.total_pages = total_pages
        self.pages = pages  # List of {"page_number": int, "raw_text": str, "cleaned_text": str}
        self.full_text = full_text

def extract_text_from_pdf(file_path: str) -> PDFExtractionResult:
    """
    Extract text from PDF using PyMuPDF (fitz) page-by-page.
    Preserves exact 1-indexed page numbers.
    """
    doc = fitz.open(file_path)
    total_pages = len(doc)
    pages = []
    full_text_parts = []

    for page_idx in range(total_pages):
        page = doc.load_page(page_idx)
        raw_text = page.get_text("text") or ""
        cleaned = clean_text(raw_text)
        page_num = page_idx + 1

        pages.append({
            "page_number": page_num,
            "raw_text": raw_text,
            "cleaned_text": cleaned
        })
        if cleaned:
            full_text_parts.append(f"--- Page {page_num} ---\n" + cleaned)

    doc.close()
    return PDFExtractionResult(
        total_pages=total_pages,
        pages=pages,
        full_text="\n\n".join(full_text_parts)
    )
