from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.quiz import (
    QuizResponse,
    QuizCreateRequest,
    QuizSubmissionRequest,
    QuizResultResponse,
    QuizAttemptSummary
)
from app.services.quiz_service import QuizService

router = APIRouter(prefix="/materials/{material_id}/quiz", tags=["Gamified Quiz Engine"])

@router.get("", response_model=QuizResponse)
def get_or_create_quiz(
    material_id: int,
    num_questions: Optional[int] = 10,
    difficulty: Optional[str] = "standard",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve existing quiz for the specified material,
    or automatically generate a recommended 10-question quiz if none exists.
    """
    existing = QuizService.get_quiz(db, material_id, current_user.id)
    if existing:
        return existing
    
    return QuizService.generate_quiz(
        db=db,
        material_id=material_id,
        user_id=current_user.id,
        num_questions=num_questions or 10,
        difficulty=difficulty or "standard"
    )

@router.post("/generate", response_model=QuizResponse)
def generate_quiz(
    material_id: int,
    body: QuizCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Synthesize a brand new quiz based on uploaded PDF syllabus notes.
    """
    num_q = body.num_questions if body.num_questions and body.num_questions > 0 else 10
    difficulty = body.difficulty or "standard"
    return QuizService.generate_quiz(
        db=db,
        material_id=material_id,
        user_id=current_user.id,
        num_questions=num_q,
        difficulty=difficulty
    )

@router.post("/{quiz_id}/submit", response_model=QuizResultResponse)
def submit_quiz(
    material_id: int,
    quiz_id: int,
    body: QuizSubmissionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Evaluate quiz submission answers against the material quiz questions.
    Returns calculated score, pass/fail status, and per-question evaluations.
    """
    return QuizService.submit_quiz(
        db=db,
        quiz_id=quiz_id,
        user_id=current_user.id,
        answers=body.answers,
        mode=body.mode or "realtime"
    )

@router.get("/attempts", response_model=List[QuizAttemptSummary])
def get_quiz_attempts(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve history of previous quiz attempts for this material.
    """
    return QuizService.get_attempts(db, material_id, current_user.id)
