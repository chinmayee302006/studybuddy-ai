from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

class TopicBase(BaseModel):
    name: str
    description: Optional[str] = None
    page_reference: Optional[int] = None
    subtopics: List[str] = []
    order: Optional[int] = 0

class TopicCreate(TopicBase):
    material_id: int

class TopicResponse(BaseModel):
    id: int
    material_id: int
    name: str
    description: Optional[str] = None
    page_reference: Optional[int] = None
    subtopics: List[str] = []
    order: int
    created_at: datetime

    class Config:
        from_attributes = True
