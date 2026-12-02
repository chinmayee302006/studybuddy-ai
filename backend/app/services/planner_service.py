import json
import math
import re
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.material import StudyMaterial, DocumentChunk
from app.models.topic import Topic
from app.models.study_plan import StudyPlan
from app.schemas.planner import PlanStep, StudyPlanResponse
from app.ai.llm_client import LLMClient
from app.core.config import settings
import httpx

THEMES = ["sage", "terracotta", "gold", "emerald", "violet", "cyan", "amber", "rose"]

class PlannerService:

    @staticmethod
    def get_plan(db: Session, material_id: int, user_id: int) -> Optional[StudyPlanResponse]:
        plan = db.query(StudyPlan).filter(
            StudyPlan.material_id == material_id,
            StudyPlan.user_id == user_id
        ).first()

        if not plan:
            return None

        material = db.query(StudyMaterial).filter(StudyMaterial.id == material_id).first()
        steps_raw = json.loads(plan.steps_json) if plan.steps_json else []
        steps = [PlanStep(**s) for s in steps_raw]

        return StudyPlanResponse(
            id=plan.id,
            material_id=plan.material_id,
            material_title=material.title if material else "Course Material",
            title=plan.title,
            pace=plan.pace,
            total_steps=plan.total_steps,
            completed_steps=plan.completed_steps,
            steps=steps,
            created_at=plan.created_at,
            updated_at=plan.updated_at
        )

    @staticmethod
    def update_step_status(
        db: Session,
        material_id: int,
        user_id: int,
        step_number: int,
        completed: bool
    ) -> StudyPlanResponse:
        plan = db.query(StudyPlan).filter(
            StudyPlan.material_id == material_id,
            StudyPlan.user_id == user_id
        ).first()

        if not plan:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study plan not found.")

        steps_raw = json.loads(plan.steps_json) if plan.steps_json else []
        updated_completed = 0

        for s in steps_raw:
            if s.get("step") == step_number:
                s["status"] = "completed" if completed else "pending"
            if s.get("status") == "completed":
                updated_completed += 1

        plan.steps_json = json.dumps(steps_raw)
        plan.completed_steps = updated_completed
        db.commit()
        db.refresh(plan)

        material = db.query(StudyMaterial).filter(StudyMaterial.id == material_id).first()
        steps = [PlanStep(**s) for s in steps_raw]

        return StudyPlanResponse(
            id=plan.id,
            material_id=plan.material_id,
            material_title=material.title if material else "Course Material",
            title=plan.title,
            pace=plan.pace,
            total_steps=plan.total_steps,
            completed_steps=plan.completed_steps,
            steps=steps,
            created_at=plan.created_at,
            updated_at=plan.updated_at
        )

    @classmethod
    def generate_plan(
        cls,
        db: Session,
        material_id: int,
        user_id: int,
        pace: str = "balanced"
    ) -> StudyPlanResponse:
        material = db.query(StudyMaterial).filter(
            StudyMaterial.id == material_id,
            StudyMaterial.user_id == user_id
        ).first()

        if not material:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study material not found.")

        topics = db.query(Topic).filter(Topic.material_id == material_id).order_by(Topic.order.asc()).all()
        chunks = db.query(DocumentChunk).filter(DocumentChunk.material_id == material_id).order_by(DocumentChunk.chunk_index.asc()).limit(15).all()

        total_pages = material.total_pages or 1

        # Target step count according to pace
        if pace == "sprint":
            target_steps = min(max(3, math.ceil(total_pages / 4)), 5)
        elif pace == "comprehensive":
            target_steps = min(max(7, math.ceil(total_pages / 1.5)), 12)
        else:  # balanced
            target_steps = min(max(5, math.ceil(total_pages / 2.5)), 8)

        steps = cls._generate_steps_with_ai(
            material_title=material.title,
            total_pages=total_pages,
            topics=topics,
            chunks=chunks,
            target_steps=target_steps,
            pace=pace
        )

        # Check for existing plan or create new
        existing_plan = db.query(StudyPlan).filter(
            StudyPlan.material_id == material_id,
            StudyPlan.user_id == user_id
        ).first()

        title = f"{material.title} • {pace.capitalize()} Mastery Plan"

        if existing_plan:
            existing_plan.title = title
            existing_plan.pace = pace
            existing_plan.total_steps = len(steps)
            existing_plan.completed_steps = sum(1 for s in steps if s.status == "completed")
            existing_plan.steps_json = json.dumps([s.model_dump() for s in steps])
            db.commit()
            db.refresh(existing_plan)
            plan_record = existing_plan
        else:
            new_plan = StudyPlan(
                user_id=user_id,
                material_id=material_id,
                title=title,
                pace=pace,
                total_steps=len(steps),
                completed_steps=0,
                steps_json=json.dumps([s.model_dump() for s in steps])
            )
            db.add(new_plan)
            db.commit()
            db.refresh(new_plan)
            plan_record = new_plan

        return StudyPlanResponse(
            id=plan_record.id,
            material_id=plan_record.material_id,
            material_title=material.title,
            title=plan_record.title,
            pace=plan_record.pace,
            total_steps=plan_record.total_steps,
            completed_steps=plan_record.completed_steps,
            steps=steps,
            created_at=plan_record.created_at,
            updated_at=plan_record.updated_at
        )

    @classmethod
    def _generate_steps_with_ai(
        cls,
        material_title: str,
        total_pages: int,
        topics: List[Topic],
        chunks: List[DocumentChunk],
        target_steps: int,
        pace: str
    ) -> List[PlanStep]:
        """
        Attempts LLM-based structured plan synthesis. If unavailable or invalid,
        falls back to intelligent algorithmic syllabus clustering.
        """
        topic_summaries = []
        for t in topics:
            sub = json.loads(t.subtopics_json) if t.subtopics_json else []
            topic_summaries.append(f"- Topic {t.order}: {t.name} (Pg {t.page_reference or 1}) -> Subtopics: {', '.join(sub)}")

        context_text = "\n".join(topic_summaries)
        if not context_text.strip() and chunks:
            context_text = "\n".join([f"Page {c.page_number}: {c.content[:200]}..." for c in chunks[:6]])

        # If Gemini API Key is configured, attempt direct structured generation
        if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip():
            prompt = (
                f"You are an expert curriculum designer and academic tutor. "
                f"Create a step-by-step syllabus study plan to master this PDF material.\n\n"
                f"Document: \"{material_title}\"\n"
                f"Total Pages: {total_pages}\n"
                f"Study Pace: {pace} (generate exactly {target_steps} progressive steps)\n"
                f"Topics & Content:\n{context_text}\n\n"
                f"Respond with ONLY a raw JSON array of {target_steps} step objects. No markdown backticks, no markdown fence.\n"
                f"Schema per object:\n"
                f"{{\n"
                f'  "step": 1,\n'
                f'  "day_label": "Day 1",\n'
                f'  "title": "Clear concise topic milestone title",\n'
                f'  "duration_minutes": 45,\n'
                f'  "page_start": 1,\n'
                f'  "page_end": 3,\n'
                f'  "summary": "2-3 sentences explaining learning objectives",\n'
                f'  "key_concepts": ["Concept 1", "Concept 2", "Concept 3"],\n'
                f'  "study_tips": "Practical memory or active-recall advice",\n'
                f'  "quiz_question": "A check-for-understanding question"\n'
                f"}}"
            )

            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key={settings.GEMINI_API_KEY.strip()}"
                payload = {
                    "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.3, "maxOutputTokens": 2048}
                }
                with httpx.Client(timeout=25.0) as client:
                    resp = client.post(url, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        raw_text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                        raw_text = re.sub(r'^```json\s*', '', raw_text)
                        raw_text = re.sub(r'^```\s*', '', raw_text)
                        raw_text = re.sub(r'\s*```$', '', raw_text)
                        parsed = json.loads(raw_text)
                        if isinstance(parsed, list) and len(parsed) > 0:
                            steps = []
                            for idx, item in enumerate(parsed):
                                theme = THEMES[idx % len(THEMES)]
                                steps.append(PlanStep(
                                    step=item.get("step", idx + 1),
                                    day_label=item.get("day_label", f"Day {idx + 1}"),
                                    title=item.get("title", f"Milestone {idx + 1}"),
                                    duration_minutes=item.get("duration_minutes", 45),
                                    page_start=item.get("page_start", 1),
                                    page_end=item.get("page_end", total_pages),
                                    summary=item.get("summary", ""),
                                    key_concepts=item.get("key_concepts", []),
                                    study_tips=item.get("study_tips", "Test yourself using active recall."),
                                    quiz_question=item.get("quiz_question", "Explain this milestone in your own words."),
                                    status="pending",
                                    gradient_theme=theme
                                ))
                            return steps
            except Exception as e:
                print(f"[Planner AI Generation Fallback] {e}")

        # Intelligent Built-in Fallback Synthesis
        return cls._synthesize_algorithmic_plan(material_title, total_pages, topics, chunks, target_steps, pace)

    @classmethod
    def _synthesize_algorithmic_plan(
        cls,
        material_title: str,
        total_pages: int,
        topics: List[Topic],
        chunks: List[DocumentChunk],
        target_steps: int,
        pace: str
    ) -> List[PlanStep]:
        steps: List[PlanStep] = []
        pages_per_step = max(1, math.ceil(total_pages / target_steps))

        study_strategies = [
            ("Foundational Overview", "Focus on core terminology, definitions, and mental models before diving into edge cases."),
            ("Feynman Technique", "Explain this concept in simple everyday language without looking at your slides."),
            ("Active Recall & Spaced Repetition", "Write down everything you remember about this section before reviewing the text."),
            ("Side-by-Side Comparison", "Chart the trade-offs, advantages, and limitations of the mechanisms covered."),
            ("Synthesis & Practice Check", "Formulate exam-style application questions and verify using your course notes.")
        ]

        # Use topics if extracted, else chunk content
        topic_list = list(topics)

        for i in range(target_steps):
            step_num = i + 1
            start_pg = min(1 + (i * pages_per_step), total_pages)
            end_pg = min(start_pg + pages_per_step - 1, total_pages)
            if i == target_steps - 1:
                end_pg = total_pages

            day_label = f"Day {step_num}" if pace != "sprint" else f"Phase {step_num}"
            duration = 35 + (i % 3) * 15

            # Match topics that fall into this page range or distribute by index
            if topic_list and len(topic_list) >= target_steps:
                assigned_topic = topic_list[i]
                sub = json.loads(assigned_topic.subtopics_json) if assigned_topic.subtopics_json else []
                title = assigned_topic.name
                summary = assigned_topic.description or f"Master essential mechanisms detailed on pages {start_pg} through {end_pg}."
                concepts = sub if sub else [assigned_topic.name, "Foundational Concepts", "Practical Execution"]
            elif topic_list and i < len(topic_list):
                assigned_topic = topic_list[i]
                sub = json.loads(assigned_topic.subtopics_json) if assigned_topic.subtopics_json else []
                title = assigned_topic.name
                summary = assigned_topic.description or f"Covers primary curriculum topics across pages {start_pg}-{end_pg}."
                concepts = sub if sub else ["Key Principles", "Analytical Frameworks"]
            else:
                if i == 0:
                    title = f"Foundations of {material_title}"
                    summary = f"Establish core vocabulary, structural definitions, and fundamental premises (Pages {start_pg}-{end_pg})."
                    concepts = ["Core Terminology", "System Architecture", "Fundamental Assumptions"]
                elif i == target_steps - 1:
                    title = f"Mastery & Comprehensive Synthesis"
                    summary = f"Synthesize all interconnected course modules, edge cases, and exam-readiness checkpoints (Pages {start_pg}-{end_pg})."
                    concepts = ["Integrated Analysis", "Critical Trade-offs", "Exam-Readiness Check"]
                else:
                    title = f"Advanced Deep Dive: Module {step_num}"
                    summary = f"In-depth analysis of methodologies, execution rules, and system protocols (Pages {start_pg}-{end_pg})."
                    concepts = ["Core Protocols", "Mechanism Analysis", "Implementation Constraints"]

            strategy_title, strategy_tip = study_strategies[i % len(study_strategies)]
            quiz_q = f"How does the core concept in {title} operate under unexpected system conditions or edge cases?"

            theme = THEMES[i % len(THEMES)]

            steps.append(PlanStep(
                step=step_num,
                day_label=day_label,
                title=title,
                duration_minutes=duration,
                page_start=start_pg,
                page_end=end_pg,
                summary=summary,
                key_concepts=concepts[:4],
                study_tips=f"💡 {strategy_title}: {strategy_tip}",
                quiz_question=quiz_q,
                status="pending",
                gradient_theme=theme
            ))

        return steps
