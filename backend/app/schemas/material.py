from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.models.material import ProcessingStatus

class ChunkResponse(BaseModel):
    id: int
    chunk_index: int
    page_number: int
    content: str
    token_count: int

    class Config:
        from_attributes = True

class MaterialResponse(BaseModel):
    id: int
    user_id: int
    title: str
    original_filename: str
    file_size: int
    total_pages: int
    status: ProcessingStatus
    error_message: Optional[str] = None
    created_at: datetime
    topic_count: Optional[int] = 0
    chunk_count: Optional[int] = 0

    class Config:
        from_attributes = True

class MaterialProcessStatus(BaseModel):
    material_id: int
    status: ProcessingStatus
    message: str
    total_pages: int
    total_chunks: int
    total_topics: int
