import os
import pytest
from app.document_processing.extractor import extract_text_from_pdf
from app.document_processing.chunker import chunk_document_pages
from app.ai.topic_extractor import extract_topics_from_document

def test_pdf_extraction_and_chunking():
    pdf_path = os.path.join("backend", "sample_data", "DBMS_Unit_3.pdf")
    assert os.path.exists(pdf_path), "Sample PDF should exist"

    # 1. Extraction
    result = extract_text_from_pdf(pdf_path)
    assert result.total_pages == 4
    assert len(result.pages) == 4
    assert "ACID" in result.full_text
    assert "Serializability" in result.full_text

    # Verify 1-indexed pages
    assert result.pages[0]["page_number"] == 1
    assert result.pages[3]["page_number"] == 4

    # 2. Chunking
    chunks = chunk_document_pages(result.pages)
    assert len(chunks) >= 4
    for chunk in chunks:
        assert "chunk_index" in chunk
        assert "page_number" in chunk
        assert "content" in chunk
        assert chunk["page_number"] in [1, 2, 3, 4]

    # 3. Topic Extraction
    topics = extract_topics_from_document(result.pages)
    assert len(topics) >= 2
    topic_names = [t["name"] for t in topics]
    assert any("Transaction" in name or "ACID" in name or "Section" in name for name in topic_names)
