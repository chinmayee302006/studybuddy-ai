from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.services.tutor_service import TutorService

router = APIRouter(prefix="/tutor", tags=["AI Tutor"])

@router.post("/ask", response_model=ChatQueryResponse)
def ask_tutor(
    request: ChatQueryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Ask StudyBuddy AI a question grounded in uploaded academic materials.
    Executes RAG retrieval, invokes LLM / Grounded Synthesizer,
    persists chat history, and returns response with verified page-level source citations.
    """
    if not request.question.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty."
        )

    try:
        response = TutorService.answer_question(
            db=db,
            request=request,
            user_id=current_user.id
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating tutor response: {str(e)}"
        )
