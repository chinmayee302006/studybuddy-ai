from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.models.chat import MessageRole

class SourceReference(BaseModel):
    material_title: str
    page_number: int
    chunk_id: Optional[int] = None
    excerpt: str

class ChatMessageCreate(BaseModel):
    content: str
    role: Optional[MessageRole] = MessageRole.USER

class ChatMessageResponse(BaseModel):
    id: int
    session_id: int
    role: MessageRole
    content: str
    sources: List[SourceReference] = []
    created_at: datetime

    class Config:
        from_attributes = True

class ChatQueryRequest(BaseModel):
    question: str
    material_id: Optional[int] = None
    session_id: Optional[int] = None
    prompt_mode: Optional[str] = "standard"  # standard, explain_simply, give_example, quiz_me, summarize, compare

class ChatQueryResponse(BaseModel):
    answer: str
    session_id: int
    message_id: int
    sources: List[SourceReference] = []
    prompt_mode: str = "standard"

class ChatSessionCreate(BaseModel):
    title: Optional[str] = "Study Session"
    material_id: Optional[int] = None

class ChatSessionResponse(BaseModel):
    id: int
    user_id: int
    material_id: Optional[int] = None
    material_title: Optional[str] = None
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = 0

    class Config:
        from_attributes = True

class SessionDetailResponse(ChatSessionResponse):
    messages: List[ChatMessageResponse] = []
