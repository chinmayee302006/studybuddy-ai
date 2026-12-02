from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.planner import StudyPlanResponse, StudyPlanCreate, StepProgressUpdate
from app.services.planner_service import PlannerService

router = APIRouter(prefix="/materials/{material_id}/plan", tags=["Syllabus Study Planner"])

@router.get("", response_model=StudyPlanResponse)
def get_or_create_study_plan(
    material_id: int,
    pace: Optional[str] = "balanced",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve existing syllabus study plan for a material,
    or automatically generate a recommended plan if one does not exist yet.
    """
    existing = PlannerService.get_plan(db, material_id, current_user.id)
    if existing:
        return existing
    
    # Auto-generate recommended plan
    return PlannerService.generate_plan(db, material_id, current_user.id, pace=pace or "balanced")

@router.post("/generate", response_model=StudyPlanResponse)
def generate_study_plan(
    material_id: int,
    body: StudyPlanCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate or re-generate an AI syllabus completion plan with a specified pace
    ('sprint', 'balanced', or 'comprehensive').
    """
    pace = body.pace or "balanced"
    return PlannerService.generate_plan(db, material_id, current_user.id, pace=pace)

@router.put("/steps/{step_number}", response_model=StudyPlanResponse)
def update_step_progress(
    material_id: int,
    step_number: int,
    body: StepProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Mark a specific step in the syllabus plan as completed or pending.
    """
    return PlannerService.update_step_status(
        db=db,
        material_id=material_id,
        user_id=current_user.id,
        step_number=step_number,
        completed=body.completed
    )
