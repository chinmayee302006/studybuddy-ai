import os
from typing import Optional
from pydantic_settings import BaseSettings

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEFAULT_SQLITE_PATH = os.path.join(BACKEND_DIR, "studybuddy.db").replace("\\", "/")

def get_default_db_url() -> str:
    url = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_SQLITE_PATH}")
    if url in ("sqlite:///./studybuddy.db", "sqlite:///studybuddy.db"):
        return f"sqlite:///{DEFAULT_SQLITE_PATH}"
    return url

class Settings(BaseSettings):
    PROJECT_NAME: str = "StudyBuddy AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = get_default_db_url()
    
    # Security & JWT
    JWT_SECRET: str = os.getenv("JWT_SECRET", "studybuddy_super_secret_jwt_key_2026_academic_assistant")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    
    # AI APIs
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY", None)
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY", None)
    
    # Storage
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "./uploads")
    MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))
    
    # Environment
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("true", "1")
    
    model_config = {
        "env_file": ".env",
        "extra": "ignore"
    }

settings = Settings()

# Ensure uploads directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
