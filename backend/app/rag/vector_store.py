import json
from typing import List, Tuple, Dict, Any, Optional
import numpy as np

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Compute cosine similarity between two vectors."""
    a = np.array(v1, dtype=np.float32)
    b = np.array(v2, dtype=np.float32)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))

class VectorStore:
    """
    In-database/In-memory vector store manager.
    Works seamlessly with DocumentChunk records across SQLite and PostgreSQL.
    """

    @staticmethod
    def search_similar_chunks(
        query_embedding: List[float],
        chunks_with_embeddings: List[Dict[str, Any]],
        top_k: int = 4
    ) -> List[Tuple[Dict[str, Any], float]]:
        """
        Calculates similarity scores for candidate chunks and returns top_k highest scoring chunks.
        chunks_with_embeddings: list of dicts with keys: 'id', 'chunk_index', 'page_number', 'content', 'embedding_json', 'material_title'
        """
        scored_chunks = []

        for chunk in chunks_with_embeddings:
            emb_str = chunk.get("embedding_json")
            if not emb_str:
                continue

            try:
                chunk_vec = json.loads(emb_str)
                score = cosine_similarity(query_embedding, chunk_vec)
                scored_chunks.append((chunk, score))
            except Exception:
                continue

        # Sort descending by similarity score
        scored_chunks.sort(key=lambda x: x[1], reverse=True)
        return scored_chunks[:top_k]
