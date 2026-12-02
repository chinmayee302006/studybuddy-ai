from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[str]  # 4 relevant options
    correct_index: int  # 0, 1, 2, or 3
    explanation: str
    topic: Optional[str] = "Key Concept"
    difficulty: Optional[str] = "medium"

class QuizCreateRequest(BaseModel):
    num_questions: Optional[int] = 10
    difficulty: Optional[str] = "standard"

class QuizResponse(BaseModel):
    id: int
    material_id: int
    material_title: str
    title: str
    total_questions: int
    difficulty: str
    questions: List[QuizQuestion]
    created_at: datetime

    class Config:
        from_attributes = True

class QuizSubmissionRequest(BaseModel):
    answers: Dict[str, int]  # question index (as string or int) -> chosen option index (0..3)
    mode: Optional[str] = "realtime"  # "realtime" or "exam"

class QuizEvaluationItem(BaseModel):
    question_index: int
    question: str
    options: List[str]
    selected_index: Optional[int] = None
    correct_index: int
    is_correct: bool
    explanation: str
    topic: Optional[str] = "Concept"

class QuizResultResponse(BaseModel):
    attempt_id: int
    quiz_id: int
    material_id: int
    material_title: str
    score: int
    total_questions: int
    percentage: int
    passed: bool  # True if score >= 5 (or >= 50%)
    mode: str
    evaluations: List[QuizEvaluationItem]
    created_at: datetime

class QuizAttemptSummary(BaseModel):
    id: int
    quiz_id: int
    material_id: int
    score: int
    total_questions: int
    percentage: int
    passed: bool
    mode: str
    created_at: datetime

    class Config:
        from_attributes = True
