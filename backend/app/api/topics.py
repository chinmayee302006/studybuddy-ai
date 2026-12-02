import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.material import StudyMaterial
from app.models.topic import Topic
from app.schemas.topic import TopicResponse

router = APIRouter(prefix="/topics", tags=["Topics"])

@router.get("/material/{material_id}", response_model=List[TopicResponse])
def get_material_topics(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve all extracted topics and subtopics for a specific material."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()

    if not material:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found.")

    topics = db.query(Topic).filter(
        Topic.material_id == material_id
    ).order_by(Topic.order.asc()).all()

    result = []
    for t in topics:
        subtopics = json.loads(t.subtopics_json or "[]")
        result.append(TopicResponse(
            id=t.id,
            material_id=t.material_id,
            name=t.name,
            description=t.description,
            page_reference=t.page_reference,
            subtopics=subtopics,
            order=t.order,
            created_at=t.created_at
        ))
    return result

@router.get("", response_model=List[TopicResponse])
def get_all_user_topics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve all extracted topics across all materials owned by the student."""
    topics = db.query(Topic).join(
        StudyMaterial, Topic.material_id == StudyMaterial.id
    ).filter(
        StudyMaterial.user_id == current_user.id
    ).order_by(Topic.material_id.asc(), Topic.order.asc()).all()

    result = []
    for t in topics:
        subtopics = json.loads(t.subtopics_json or "[]")
        result.append(TopicResponse(
            id=t.id,
            material_id=t.material_id,
            name=t.name,
            description=t.description,
            page_reference=t.page_reference,
            subtopics=subtopics,
            order=t.order,
            created_at=t.created_at
        ))
    return result
