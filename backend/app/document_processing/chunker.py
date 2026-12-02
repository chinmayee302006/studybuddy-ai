from typing import List, Dict, Any

def chunk_document_pages(
    pages: List[Dict[str, Any]],
    chunk_size: int = 700,
    chunk_overlap: int = 120
) -> List[Dict[str, Any]]:
    """
    Chunks document page-by-page preserving exact source page numbers.
    Returns list of dicts with:
    - chunk_index: int
    - page_number: int
    - content: str
    - token_count: int (estimated as len(words))
    """
    chunks = []
    global_index = 0

    for page in pages:
        page_num = page["page_number"]
        text = page["cleaned_text"]
        if not text.strip():
            continue

        # Split page into logical paragraphs first
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        
        current_chunk_parts = []
        current_length = 0

        for p in paragraphs:
            p_len = len(p)
            
            # If adding this paragraph exceeds chunk_size and we already have text
            if current_length + p_len > chunk_size and current_chunk_parts:
                chunk_text = " ".join(current_chunk_parts).strip()
                if chunk_text:
                    chunks.append({
                        "chunk_index": global_index,
                        "page_number": page_num,
                        "content": chunk_text,
                        "token_count": len(chunk_text.split())
                    })
                    global_index += 1

                # Overlap: keep last part if small enough
                if len(current_chunk_parts[-1]) < chunk_overlap:
                    current_chunk_parts = [current_chunk_parts[-1], p]
                    current_length = len(current_chunk_parts[0]) + p_len
                else:
                    current_chunk_parts = [p]
                    current_length = p_len
            else:
                current_chunk_parts.append(p)
                current_length += p_len

        # Flush remaining parts on this page
        if current_chunk_parts:
            chunk_text = " ".join(current_chunk_parts).strip()
            if chunk_text:
                chunks.append({
                    "chunk_index": global_index,
                    "page_number": page_num,
                    "content": chunk_text,
                    "token_count": len(chunk_text.split())
                })
                global_index += 1

    return chunks
