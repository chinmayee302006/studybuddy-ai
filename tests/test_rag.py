import pytest
import json
from app.rag.embeddings import get_embedding
from app.rag.vector_store import VectorStore, cosine_similarity
from app.ai.llm_client import LLMClient

def test_embeddings_and_vector_search():
    text1 = "Atomicity requires that all operations of the transaction are reflected properly."
    text2 = "Precedence graph cycles indicate that the schedule is not conflict serializable."
    query = "What is atomicity in database transactions?"

    emb1 = get_embedding(text1)
    emb2 = get_embedding(text2)
    q_emb = get_embedding(query)

    assert len(emb1) == 128
    assert len(emb2) == 128
    assert len(q_emb) == 128

    sim1 = cosine_similarity(q_emb, emb1)
    sim2 = cosine_similarity(q_emb, emb2)

    # text1 is about atomicity, so sim1 should be higher than sim2
    assert sim1 > sim2

def test_llm_grounded_response():
    context = (
        "--- Source: DBMS Unit 3 (Page 1) ---\n"
        "Atomicity requires that all operations of the transaction are reflected properly in the database, "
        "or none are. If a failure occurs, partial operations are rolled back."
    )
    query = "Explain atomicity in simple terms"
    response = LLMClient.generate_response(
        prompt=query,
        context=context,
        prompt_mode="explain_simply"
    )

    assert response is not None
    assert len(response) > 50
    assert "Atomicity" in response or "atomicity" in response.lower()
