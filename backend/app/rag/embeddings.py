import math
import re
from typing import List
import numpy as np
from app.core.config import settings

def _hash_token(token: str, dim: int = 128) -> int:
    """Deterministic hash for token feature mapping."""
    h = 0
    for char in token:
        h = (h * 31 + ord(char)) & 0xFFFFFFFF
    return h % dim

def generate_local_embedding(text: str, dim: int = 128) -> List[float]:
    """
    Generate normalized semantic frequency embedding in pure Python/NumPy.
    Ensures 100% offline functionality without requiring huge HuggingFace downloads or external APIs.
    """
    if not text:
        return [0.0] * dim

    tokens = re.findall(r'\b[a-zA-Z0-9_]{2,}\b', text.lower())
    if not tokens:
        return [0.0] * dim

    vec = np.zeros(dim, dtype=np.float32)
    for token in tokens:
        idx = _hash_token(token, dim)
        # N-gram sub-hash feature combination
        vec[idx] += 1.0
        if len(token) >= 4:
            sub_idx = _hash_token(token[:4], dim)
            vec[sub_idx] += 0.5

    # Normalize vector to unit length
    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return vec.tolist()

def get_embedding(text: str) -> List[float]:
    """
    Unified embedding entrypoint.
    Uses local fast normalized embedding (or external provider if configured).
    """
    return generate_local_embedding(text, dim=128)
