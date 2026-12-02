from app.api.auth import router as auth_router
from app.api.materials import router as materials_router
from app.api.topics import router as topics_router
from app.api.tutor import router as tutor_router
from app.api.chat import router as chat_router
from app.api.planner import router as planner_router
from app.api.quiz import router as quiz_router

__all__ = [
    "auth_router",
    "materials_router",
    "topics_router",
    "tutor_router",
    "chat_router",
    "planner_router",
    "quiz_router"
]


