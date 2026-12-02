import pytest
from app.services.planner_service import PlannerService
from app.schemas.planner import PlanStep
from app.models.topic import Topic
from app.models.material import DocumentChunk

def test_algorithmic_plan_synthesis():
    topics = [
        Topic(order=1, name="Database Transactions & ACID", description="Foundations of ACID properties.", subtopics_json='["Atomicity", "Consistency", "Isolation", "Durability"]', page_reference=1),
        Topic(order=2, name="Concurrency Control Protocols", description="Locking and timestamping.", subtopics_json='["Two-Phase Locking", "Deadlocks", "Timestamp Ordering"]', page_reference=4),
        Topic(order=3, name="Recovery System & WAL", description="Write-ahead logging and checkpoints.", subtopics_json='["Log Records", "Checkpoints", "ARIES Algorithm"]', page_reference=8)
    ]
    chunks = [
        DocumentChunk(chunk_index=0, page_number=1, content="Transactions ensure reliability."),
        DocumentChunk(chunk_index=1, page_number=4, content="Concurrency control prevents conflict.")
    ]

    steps = PlannerService._synthesize_algorithmic_plan(
        material_title="Database Management Systems",
        total_pages=12,
        topics=topics,
        chunks=chunks,
        target_steps=5,
        pace="balanced"
    )

    assert len(steps) == 5
    assert all(isinstance(s, PlanStep) for s in steps)
    assert steps[0].step == 1
    assert steps[0].page_start == 1
    assert steps[-1].page_end == 12
    assert steps[0].day_label.startswith("Day")
    assert steps[0].gradient_theme is not None
    assert len(steps[0].key_concepts) > 0
    assert steps[0].quiz_question is not None
