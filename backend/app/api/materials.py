import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.material import StudyMaterial, DocumentChunk, ProcessingStatus
from app.models.topic import Topic
from app.schemas.material import MaterialResponse, ChunkResponse, MaterialProcessStatus
from app.services.material_service import MaterialService
from app.core.config import settings

router = APIRouter(prefix="/materials", tags=["Study Materials"])

@router.post("/upload", response_model=MaterialResponse, status_code=status.HTTP_201_CREATED)
async def upload_material(
    file: UploadFile = File(...),
    title: str = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload a study material PDF.
    Validates format, saves file, and initiates document extraction, chunking, and topic extraction.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF documents (.pdf) are supported."
        )

    # Read file to check size
    file_bytes = await file.read()
    file_size = len(file_bytes)
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    # Reset cursor for saving
    await file.seek(0)
    file_path = MaterialService.save_upload_file(file, current_user.id)

    mat_title = title.strip() if title and title.strip() else os.path.splitext(file.filename)[0]

    material = StudyMaterial(
        user_id=current_user.id,
        title=mat_title,
        original_filename=file.filename,
        file_path=file_path,
        file_size=file_size,
        status=ProcessingStatus.PROCESSING
    )
    db.add(material)
    db.commit()
    db.refresh(material)

    # Process immediately synchronously to return completed state
    try:
        material = MaterialService.process_material(db, material)
    except Exception as e:
        # Error logged in material record
        pass

    topic_count = db.query(Topic).filter(Topic.material_id == material.id).count()
    chunk_count = db.query(DocumentChunk).filter(DocumentChunk.material_id == material.id).count()

    return MaterialResponse(
        id=material.id,
        user_id=material.user_id,
        title=material.title,
        original_filename=material.original_filename,
        file_size=material.file_size,
        total_pages=material.total_pages,
        status=material.status,
        error_message=material.error_message,
        created_at=material.created_at,
        topic_count=topic_count,
        chunk_count=chunk_count
    )

@router.get("", response_model=List[MaterialResponse])
def list_materials(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all study materials uploaded by the current student."""
    materials_data = MaterialService.get_user_materials(db, current_user.id)
    return [MaterialResponse(**m) for m in materials_data]

@router.get("/{material_id}", response_model=MaterialResponse)
def get_material(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve details of a specific study material."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()

    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study material not found."
        )

    topic_count = db.query(Topic).filter(Topic.material_id == material.id).count()
    chunk_count = db.query(DocumentChunk).filter(DocumentChunk.material_id == material.id).count()

    return MaterialResponse(
        id=material.id,
        user_id=material.user_id,
        title=material.title,
        original_filename=material.original_filename,
        file_size=material.file_size,
        total_pages=material.total_pages,
        status=material.status,
        error_message=material.error_message,
        created_at=material.created_at,
        topic_count=topic_count,
        chunk_count=chunk_count
    )

@router.post("/{material_id}/process", response_model=MaterialProcessStatus)
def reprocess_material(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Re-run extraction, chunking, embeddings, and topic detection on an existing PDF."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()

    if not material:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found.")

    material = MaterialService.process_material(db, material)
    total_chunks = db.query(DocumentChunk).filter(DocumentChunk.material_id == material.id).count()
    total_topics = db.query(Topic).filter(Topic.material_id == material.id).count()

    return MaterialProcessStatus(
        material_id=material.id,
        status=material.status,
        message="Material successfully processed." if material.status == ProcessingStatus.COMPLETED else material.error_message or "Failed",
        total_pages=material.total_pages,
        total_chunks=total_chunks,
        total_topics=total_topics
    )

@router.get("/{material_id}/chunks", response_model=List[ChunkResponse])
def get_material_chunks(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get extracted document chunks for inspecting RAG knowledge chunks."""
    material = db.query(StudyMaterial).filter(
        StudyMaterial.id == material_id,
        StudyMaterial.user_id == current_user.id
    ).first()

    if not material:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found.")

    chunks = db.query(DocumentChunk).filter(
        DocumentChunk.material_id == material_id
    ).order_by(DocumentChunk.chunk_index.asc()).all()

    return [ChunkResponse.model_validate(c) for c in chunks]

@router.delete("/{material_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_material(
    material_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a study material and its extracted knowledge chunks."""
    success = MaterialService.delete_material(db, material_id, current_user.id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found.")
    return None
