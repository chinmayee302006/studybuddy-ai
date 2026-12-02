from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from app.models.material import DocumentChunk, StudyMaterial
from app.rag.embeddings import get_embedding
from app.rag.vector_store import VectorStore
from app.schemas.chat import SourceReference

def retrieve_relevant_context(
    db: Session,
    query: str,
    material_id: int = None,
    user_id: int = None,
    top_k: int = 4
) -> Tuple[str, List[SourceReference]]:
    """
    Retrieves top_k relevant document chunks for the given query.
    Restricts search to specified material_id or all user's materials.
    Returns:
    - context_text: Formatted context string for LLM prompting
    - sources: List of SourceReference objects for UI source badges
    """
    # Build query on chunks joined with material
    query_obj = db.query(DocumentChunk, StudyMaterial.title).join(
        StudyMaterial, DocumentChunk.material_id == StudyMaterial.id
    )

    if material_id:
        query_obj = query_obj.filter(DocumentChunk.material_id == material_id)
    elif user_id:
        query_obj = query_obj.filter(StudyMaterial.user_id == user_id)

    db_results = query_obj.all()
    if not db_results:
        return "", []

    chunk_dicts = []
    for chunk, mat_title in db_results:
        chunk_dicts.append({
            "id": chunk.id,
            "chunk_index": chunk.chunk_index,
            "page_number": chunk.page_number,
            "content": chunk.content,
            "embedding_json": chunk.embedding_json,
            "material_title": mat_title
        })

    query_embedding = get_embedding(query)
    top_results = VectorStore.search_similar_chunks(query_embedding, chunk_dicts, top_k=top_k)

    context_blocks = []
    sources: List[SourceReference] = []

    for chunk_data, score in top_results:
        mat_title = chunk_data["material_title"]
        page_num = chunk_data["page_number"]
        content = chunk_data["content"]

        context_blocks.append(
            f"--- Source: {mat_title} (Page {page_num}) ---\n{content}"
        )

        # Create snippet excerpt (max 150 chars)
        excerpt = content[:150].strip() + ("..." if len(content) > 150 else "")
        sources.append(
            SourceReference(
                material_title=mat_title,
                page_number=page_num,
                chunk_id=chunk_data["id"],
                excerpt=excerpt
            )
        )

    context_text = "\n\n".join(context_blocks)
    return context_text, sources
