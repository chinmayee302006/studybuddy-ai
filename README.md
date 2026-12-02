# StudyBuddy AI

### **StudyBuddy AI: An Integrated Intelligent Learning Assistant for Personalized Academic Support**

> *"From answering questions to understanding learners."*

StudyBuddy AI is a research-oriented, full-stack intelligent learning platform designed to bridge academic course materials with retrieval-augmented generation (RAG) and adaptive student modeling. The entire backend and intelligence pipeline is implemented in **Python** using **FastAPI**, **SQLAlchemy**, and **PyMuPDF**, paired with a **React** frontend styled as the **StudyBuddy Learning Universe**.

---

## 🌟 Key Features (CLA 1 Implementation)

1. **Multi-User Authentication & Role-Based Access**
   - Secure Student & Administrator accounts with salted bcrypt password hashing and HS256 JWT bearer tokens.
   - Strict student data isolation and administrator system diagnostics.

2. **Page-Bound Document Processing Engine (PyMuPDF)**
   - Ingestion of academic lecture notes, syllabus slides, and textbook chapters in PDF format.
   - Text cleaning, line-break hyphenation resolution, and semantic chunking preserving 1-indexed page boundaries (`Page X`).

3. **Automated Academic Topic Discovery**
   - Heuristic and hierarchical extraction of syllabus chapters, sections, and subtopics directly mapped to their source page references.

4. **Source-Aware RAG Pipeline**
   - Normalized dense vector embeddings with vector similarity search ranking.
   - Answers grounded in course materials accompanied by interactive **Source Badges** (e.g. `📚 DBMS Unit 3 · Page 1`) that display exact textual excerpts.

5. **Futuristic EdTech UI: "StudyBuddy Learning Universe"**
   - Ambient deep-navy space canvas with glowing gradient orbs and subtle floating stars.
   - Glassmorphic translucent surfaces with backdrop blur and smooth Framer Motion page transitions.
   - Interactive Learning Loop visualization (`Learn → Assess → Adapt → AI`).
   - Dynamic greetings, animated metric counters, and Recharts weekly study activity graphs.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0, Alembic |
| **Document Processing** | PyMuPDF (`fitz`), Regex Normalizer, Semantic Paragraph Chunker |
| **RAG & AI** | Dense Vector Embeddings, Cosine Similarity Index, Unified LLM Client (Gemini / OpenAI / Grounded Fallback) |
| **Database** | PostgreSQL (Production) with zero-friction SQLite fallback for local development |
| **Security** | Salting & Bcrypt, Python-JOSE JWT Bearer tokens |
| **Frontend** | React 19, Vite, Framer Motion, Recharts, Lucide React, Axios, Vanilla CSS |

---

## 📂 Project Structure

```text
ai chat bot/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI application, CORS, and lifespans
│   │   ├── core/
│   │   │   ├── config.py              # Pydantic Settings & environment loader
│   │   │   ├── database.py            # SQLAlchemy engine, session maker, Base
│   │   │   └── security.py            # Bcrypt hashing & JWT token provider
│   │   ├── models/                    # SQLAlchemy models (User, Material, Chunk, Topic, Chat)
│   │   ├── schemas/                   # Pydantic validation schemas
│   │   ├── api/                       # REST routes (/auth, /materials, /topics, /tutor, /chat)
│   │   ├── document_processing/       # PyMuPDF extractor, cleaner, chunker
│   │   ├── rag/                       # Embeddings, vector store, retriever
│   │   ├── ai/                        # Unified LLM client & topic extractor
│   │   └── services/                  # Business logic orchestration
│   ├── sample_data/
│   │   └── DBMS_Unit_3.pdf            # Sample academic syllabus for instant testing
│   ├── alembic/                       # Database migration configuration
│   ├── requirements.txt               # Backend Python dependencies
│   └── .env.example                   # Environment configuration template
│
├── frontend/
│   ├── src/
│   │   ├── components/                # Glass cards, UploadZone, ChatWindow, SourceBadges
│   │   ├── pages/                     # LoginPage, DashboardPage, MaterialsPage, TutorPage, AdminPage
│   │   ├── context/                   # AuthContext with JWT session management
│   │   ├── services/                  # Axios REST API services
│   │   ├── index.css                  # Modern Learning Universe design tokens
│   │   └── App.jsx                    # Routing & animated transitions
│   ├── package.json
│   └── vite.config.js                 # Dev server with proxy to backend
│
├── docs/
│   ├── architecture.md                # In-depth architectural design
│   ├── api.md                         # Complete REST API specifications
│   └── CLA1_PROGRESS.md               # CLA 1 Milestone & acceptance checklist
│
├── tests/                             # Automated pytest test suite
└── README.md
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- Python 3.11 or higher
- Node.js 18+ and npm

---

### Step 1: Set Up Backend

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

The FastAPI backend will initialize the database and run at:
- **API Server:** `http://localhost:8000`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`

---

### Step 2: Set Up Frontend

In a second terminal window:

```bash
cd frontend

# Install packages
npm install

# Start Vite development server
npm run dev
```

The frontend will run at:
- **Web App:** `http://localhost:5173`

---

## 🔑 Environment Variables (`.env`)

Copy `backend/.env.example` to `backend/.env`:

```ini
# Database (SQLite by default for instant out-of-the-box run, or PostgreSQL)
DATABASE_URL=sqlite:///./studybuddy.db
# DATABASE_URL=postgresql+psycopg2://postgres:password@localhost:5432/studybuddy

# JWT Authentication
JWT_SECRET=studybuddy_super_secret_jwt_key_2026_academic_assistant
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ALGORITHM=HS256

# Optional External AI Keys (System uses local semantic grounded synthesis if left empty)
GEMINI_API_KEY=
OPENAI_API_KEY=

# File Storage
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=25
```

---

## 🧪 Automated Testing

Run the automated test suite verifying password security, JWT generation, PyMuPDF extraction, chunking, topic detection, and RAG search:

```bash
# From the repository root
$env:PYTHONPATH="backend"
pytest tests/ -v
```

---

## 🎓 CLA 1 Demonstration Walkthrough

You can test the complete end-to-end academic workflow in under 2 minutes:

1. **Sign In**:
   - Navigate to `http://localhost:5173`.
   - Click **"Demo Student"** on the login page (or register a new student account).
2. **Dashboard**:
   - View your dynamic greeting, metric counters, and weekly study activity.
3. **Upload Material**:
   - Go to **My Materials**.
   - Drag and drop `backend/sample_data/DBMS_Unit_3.pdf` (or your own PDF notes).
   - Observe real-time progress:
     `Uploading → Extracting text → Extracting topics → Building knowledge base → Ready`
4. **Inspect Topics**:
   - Click **Topics** to view the detected syllabus tree:
     - *Transaction Concept And Acid Properties (Page 1)*
     - *Serializability And Concurrency Anomalies (Page 2)*
     - *Lock-Based Protocols And Two-Phase Locking (Page 3)*
     - *Deadlocks And Database Recovery Management (Page 4)*
5. **Chat with AI Tutor**:
   - Click **Ask Tutor** or open **AI Tutor** from the sidebar.
   - Select prompt chip `[💡 Explain simply]` or ask:
     > *"Explain ACID properties and Atomicity in simple terms."*
   - StudyBuddy answers using the grounded text.
   - Click the **Source Badge** (`📚 DBMS Unit 3 · Page 1`) to inspect the verified excerpt!
6. **Administrator Mode**:
   - Log in using `admin@studybuddy.ai` / `admin123` to inspect the registered learner table and platform diagnostics.

---

## 🗺️ Future Roadmap (CLA 2 & CLA 3)

- **CLA 2 (Assessment & Diagnostics):** Automated diagnostic quiz generation, Bloom's taxonomy difficulty grading, Bayesian Knowledge Tracing, and knowledge gap detection.
- **CLA 3 (Adaptive Learning Loop):** Spaced repetition flashcards based on individual forgetting curves, viva voce practice mode, and personalized revision timetables.
