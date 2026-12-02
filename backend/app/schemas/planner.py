from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class PlanStep(BaseModel):
    step: int
    day_label: str
    title: str
    duration_minutes: int
    page_start: int
    page_end: int
    summary: str
    key_concepts: List[str]
    study_tips: Optional[str] = None
    quiz_question: Optional[str] = None
    status: str = "pending"  # "pending", "in_progress", "completed"
    gradient_theme: Optional[str] = "sage"

class StudyPlanCreate(BaseModel):
    pace: Optional[str] = "balanced"  # "sprint", "balanced", "comprehensive"

class StudyPlanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    material_id: int
    material_title: str
    title: str
    pace: str
    total_steps: int
    completed_steps: int
    steps: List[PlanStep]
    created_at: datetime
    updated_at: datetime


class StepProgressUpdate(BaseModel):
    completed: bool
