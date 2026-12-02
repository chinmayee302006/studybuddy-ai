# StudyBuddy AI — Architectural Design & System Specifications

**Project Title:** StudyBuddy AI: An Integrated Intelligent Learning Assistant for Personalized Academic Support  
**Core Philosophy:** *"From answering questions to understanding learners."*  
**Backend Framework:** Python (FastAPI + SQLAlchemy + PyMuPDF)  
**Frontend Framework:** React (Vite + Framer Motion + Recharts)

---

## 1. High-Level System Architecture

The StudyBuddy AI platform is designed around a clean separation of concerns, decoupling ingestion, vector indexing, retrieval-augmented generation (RAG), and user-facing interactive interfaces:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    STUDYBUDDY LEARNING UNIVERSE (UI/UX)                     │
│  React (Vite) · Framer Motion · Recharts · Lucide · Ambient Canvas System  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ REST / JSON (JWT Authenticated)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FASTAPI BACKEND GATEWAY                           │
│  Routers: /api/auth · /api/materials · /api/topics · /api/tutor · /api/chat │
└───────────────────┬──────────────────────────────────┬──────────────────────┘
                    │                                  │
                    ▼                                  ▼
   ┌────────────────────────────────┐ ┌─────────────────────────────────┐
   │    DOCUMENT EXTRACTION (PyMuPDF) │ │    RAG & AI ORCHESTRATION LAYER  │
   │  - Page-Aware Text Extraction  │ │  - Normalized Vector Embeddings │
   │  - Sentence/Paragraph Chunker  │ │  - Cosine Vector Store Search   │
   │  - Topic & Subtopic Extractor  │ │  - LLM Prompt Augmentation      │
   │  - Metadata Preservation       │ │  - Page-Level Source Citations  │
   └────────────────┬───────────────┘ └────────────────┬────────────────┘
                    │                                  │
                    └─────────────────┬────────────────┘
                                      ▼
             ┌─────────────────────────────────────────────────┐
             │               DATABASE LAYER (SQLAlchemy)       │
             │  PostgreSQL (Production) / SQLite (Development) │
             │  Entities: User, Material, Chunk, Topic, Chat   │
             └─────────────────────────────────────────────────┘
```

---

## 2. Ingestion & Document Processing Pipeline

The ingestion engine processes academic PDFs without loss of page boundaries, enabling exact source citation:

```
[ Uploaded PDF ]
       │
       ▼
[ PyMuPDF (fitz) Extractor ]
       │  • Extracts text page-by-page (1-indexed)
       │  • Records total page counts & byte sizes
       ▼
[ Text Cleaning Engine ]
       │  • Resolves hyphenated word splits across line breaks
       │  • Normalizes erratic whitespace and non-ASCII artifacts
       ▼
[ Page-Bound Semantic Chunker ]
       │  • Chunks within page boundaries (400–800 chars, ~120 overlap)
       │  • Stores { material_id, page_number, chunk_index, token_count }
       ▼
[ Topic & Subtopic Extractor ]
       │  • Identifies syllabus chapters, sections, and concept hierarchies
       │  • Maps topics directly to source page numbers
       ▼
[ Embedding Generation & DB Persistence ]
          • Computes normalized 128-dim dense semantic embeddings
          • Persists chunk vector representations in DocumentChunk table
```

---

## 3. RAG Retrieval & Source-Aware AI Tutor Pipeline

When a student queries the AI Tutor:

```
Student Question (e.g., "Explain ACID properties simply")
       │
       ▼
[ Query Embedding Generator ]
       │  • Generates normalized query feature vector
       ▼
[ Top-k Vector Similarity Search ]
       │  • Computes cosine similarity against all candidate chunks
       │  • Filters by active material_id or student collection
       │  • Selects top 4 highest-scoring chunks
       ▼
[ Context & Citation Construction ]
       │  • Formats contextual prompt with source headers
       │  • Extracts snippet excerpts and exact page numbers
       ▼
[ Unified LLM Client ]
       │  • Mode-aware prompt engineering:
       │    - explain_simply
       │    - give_example
       │    - quiz_me
       │    - summarize
       │    - compare
       │    - standard
       ▼
[ Persistent Response & Interactive Source Badges ]
       • Answers displayed with interactive badge: "📚 DBMS Unit 3 · Page 1"
```

---

## 4. Multi-User Authentication & Access Control

- **Student Role:** Self-registration, PDF upload, personal library isolation, AI Tutor interaction, chat history review.
- **Admin Role:** System administration dashboard, registered learner overview, platform health diagnostics.
- **Token Security:** HS256 JWT bearer tokens with configurable expiration and salted bcrypt password hashing.

---

## 5. Future-Ready Extensibility (CLA 2 & CLA 3)

The database schema and architectural layers are structured for immediate expansion into:
1. **Diagnostic Assessment Engine:** Automated question generation from extracted topics.
2. **Learner Knowledge Model:** Bayesian Knowledge Tracing (BKT) or mastery scores per topic.
3. **Adaptive Spaced Repetition:** Smart revision schedules based on topic retention curves.
