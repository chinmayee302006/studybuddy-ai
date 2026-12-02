import os
import json
from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException

from app.core.config import settings
from app.models.material import StudyMaterial, DocumentChunk, ProcessingStatus
from app.models.topic import Topic
from app.document_processing.extractor import extract_text_from_pdf
from app.document_processing.chunker import chunk_document_pages
from app.ai.topic_extractor import extract_topics_from_document
from app.rag.embeddings import get_embedding

class MaterialService:

    @staticmethod
    def save_upload_file(upload_file: UploadFile, user_id: int) -> str:
        """Saves uploaded PDF to uploads directory."""
        user_dir = os.path.join(settings.UPLOAD_DIR, str(user_id))
        os.makedirs(user_dir, exist_ok=True)
        
        file_path = os.path.join(user_dir, upload_file.filename)
        # Avoid overwrite collisions
        base, ext = os.path.splitext(upload_file.filename)
        counter = 1
        while os.path.exists(file_path):
            file_path = os.path.join(user_dir, f"{base}_{counter}{ext}")
            counter += 1

        with open(file_path, "wb") as f:
            content = upload_file.file.read()
            f.write(content)

        return file_path

    @classmethod
    def process_material(cls, db: Session, material: StudyMaterial) -> StudyMaterial:
        """
        Executes the full pipeline:
        PDF -> PyMuPDF extraction -> Chunking -> Embeddings -> Topic Extraction -> DB save
        """
        material.status = ProcessingStatus.PROCESSING
        db.commit()

        try:
            # 1. PyMuPDF text extraction
            result = extract_text_from_pdf(material.file_path)
            material.total_pages = result.total_pages

            if result.total_pages == 0 or not result.full_text.strip():
                raise ValueError("PDF is empty or no readable text could be extracted.")

            # Clear any previous chunks/topics if re-processing
            db.query(DocumentChunk).filter(DocumentChunk.material_id == material.id).delete()
            db.query(Topic).filter(Topic.material_id == material.id).delete()
            db.commit()

            # 2. Chunking
            chunks_data = chunk_document_pages(result.pages)

            # 3. Embedding generation & Chunk persistence
            for c in chunks_data:
                emb = get_embedding(c["content"])
                chunk_obj = DocumentChunk(
                    material_id=material.id,
                    chunk_index=c["chunk_index"],
                    page_number=c["page_number"],
                    content=c["content"],
                    token_count=c["token_count"],
                    embedding_json=json.dumps(emb)
                )
                db.add(chunk_obj)

            # 4. Topic Extraction
            extracted_topics = extract_topics_from_document(result.pages)
            for t in extracted_topics:
                topic_obj = Topic(
                    material_id=material.id,
                    name=t["name"],
                    description=t.get("description"),
                    page_reference=t.get("page_reference"),
                    subtopics_json=json.dumps(t.get("subtopics", [])),
                    order=t.get("order", 0)
                )
                db.add(topic_obj)

            material.status = ProcessingStatus.COMPLETED
            material.error_message = None
            db.commit()
            db.refresh(material)
            return material

        except Exception as e:
            db.rollback()
            material.status = ProcessingStatus.FAILED
            material.error_message = str(e)
            db.commit()
            db.refresh(material)
            raise e

    @staticmethod
    def get_user_materials(db: Session, user_id: int) -> List[dict]:
        """Returns materials owned by the user with topic & chunk counts."""
        materials = db.query(StudyMaterial).filter(StudyMaterial.user_id == user_id).order_by(StudyMaterial.created_at.desc()).all()
        result = []
        for m in materials:
            t_count = db.query(Topic).filter(Topic.material_id == m.id).count()
            c_count = db.query(DocumentChunk).filter(DocumentChunk.material_id == m.id).count()
            res = {
                "id": m.id,
                "user_id": m.user_id,
                "title": m.title,
                "original_filename": m.original_filename,
                "file_size": m.file_size,
                "total_pages": m.total_pages,
                "status": m.status,
                "error_message": m.error_message,
                "created_at": m.created_at,
                "topic_count": t_count,
                "chunk_count": c_count
            }
            result.append(res)
        return result

    @staticmethod
    def delete_material(db: Session, material_id: int, user_id: int) -> bool:
        """Deletes material, its file, and database records."""
        material = db.query(StudyMaterial).filter(
            StudyMaterial.id == material_id,
            StudyMaterial.user_id == user_id
        ).first()

        if not material:
            return False

        # Remove file from disk
        if os.path.exists(material.file_path):
            try:
                os.remove(material.file_path)
            except Exception:
                pass

        db.delete(material)
        db.commit()
        return True
