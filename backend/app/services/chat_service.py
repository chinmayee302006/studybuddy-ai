import json
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.chat import ChatSession, ChatMessage, MessageRole
from app.models.material import StudyMaterial
from app.schemas.chat import SourceReference, ChatMessageResponse, ChatSessionResponse

class ChatService:

    @staticmethod
    def create_session(db: Session, user_id: int, material_id: Optional[int] = None, title: Optional[str] = None) -> ChatSession:
        if not title:
            if material_id:
                mat = db.query(StudyMaterial).filter(StudyMaterial.id == material_id).first()
                title = f"Study Session: {mat.title}" if mat else "Study Session"
            else:
                title = "General Learning Session"

        session = ChatSession(
            user_id=user_id,
            material_id=material_id,
            title=title
        )
        db.add(session)
        db.commit()
        db.refresh(session)
        return session

    @staticmethod
    def get_user_sessions(db: Session, user_id: int) -> List[dict]:
        sessions = db.query(ChatSession).filter(ChatSession.user_id == user_id).order_by(ChatSession.updated_at.desc()).all()
        result = []
        for s in sessions:
            mat_title = s.material.title if s.material else None
            msg_count = db.query(ChatMessage).filter(ChatMessage.session_id == s.id).count()
            result.append({
                "id": s.id,
                "user_id": s.user_id,
                "material_id": s.material_id,
                "material_title": mat_title,
                "title": s.title,
                "created_at": s.created_at,
                "updated_at": s.updated_at,
                "message_count": msg_count
            })
        return result

    @staticmethod
    def get_session_messages(db: Session, session_id: int, user_id: int) -> List[ChatMessageResponse]:
        session = db.query(ChatSession).filter(ChatSession.id == session_id, ChatSession.user_id == user_id).first()
        if not session:
            return []

        messages = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.id.asc()).all()
        formatted = []
        for m in messages:
            sources_raw = json.loads(m.sources_json or "[]")
            sources = [SourceReference(**src) for src in sources_raw]
            formatted.append(ChatMessageResponse(
                id=m.id,
                session_id=m.session_id,
                role=m.role,
                content=m.content,
                sources=sources,
                created_at=m.created_at
            ))
        return formatted

    @staticmethod
    def add_message(
        db: Session,
        session_id: int,
        role: MessageRole,
        content: str,
        sources: Optional[List[SourceReference]] = None
    ) -> ChatMessage:
        sources_list = [s.model_dump() for s in (sources or [])]
        msg = ChatMessage(
            session_id=session_id,
            role=role,
            content=content,
            sources_json=json.dumps(sources_list)
        )
        db.add(msg)
        db.commit()
        db.refresh(msg)
        return msg
