# StudyBuddy AI — REST API Documentation

Base URL: `http://localhost:8000/api`

Interactive Swagger Documentation: `http://localhost:8000/docs`  
ReDoc Documentation: `http://localhost:8000/redoc`

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new student or administrator account.
- **Request Body:**
  ```json
  {
    "email": "student@studybuddy.ai",
    "full_name": "Alex Rivera",
    "password": "securePassword123",
    "role": "student"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "email": "student@studybuddy.ai",
      "full_name": "Alex Rivera",
      "role": "student",
      "is_active": true,
      "created_at": "2026-09-12T16:00:00Z"
    }
  }
  ```

### `POST /api/auth/login`
Authenticates user credentials and returns a JWT access token.
- **Request Body:**
  ```json
  {
    "email": "student@studybuddy.ai",
    "password": "securePassword123"
  }
  ```

### `GET /api/auth/me`
Retrieves current authenticated user's profile.
- **Headers:** `Authorization: Bearer <token>`

### `GET /api/auth/admin/users`
Admin-only endpoint listing all registered users.
- **Headers:** `Authorization: Bearer <admin_token>`

---

## 2. Study Material Endpoints

### `POST /api/materials/upload`
Uploads an academic PDF, initiates PyMuPDF extraction, chunking, and topic extraction.
- **Headers:** `Authorization: Bearer <token>`, `Content-Type: multipart/form-data`
- **Form Data:**
  - `file`: PDF file (`DBMS_Unit_3.pdf`)
  - `title`: Optional custom title (`DBMS Unit 3`)
- **Response (201 Created):**
  ```json
  {
    "id": 1,
    "user_id": 1,
    "title": "DBMS Unit 3",
    "original_filename": "DBMS_Unit_3.pdf",
    "file_size": 5067,
    "total_pages": 4,
    "status": "completed",
    "error_message": null,
    "created_at": "2026-09-12T16:20:00Z",
    "topic_count": 3,
    "chunk_count": 4
  }
  ```

### `GET /api/materials`
Lists all study materials belonging to the authenticated user.

### `GET /api/materials/{id}`
Returns details for a specific study material.

### `GET /api/materials/{id}/chunks`
Returns all extracted document chunks and page numbers for a material.

### `DELETE /api/materials/{id}`
Deletes a study material and associated chunks from database and disk.

---

## 3. Topic Discovery Endpoints

### `GET /api/topics/material/{material_id}`
Returns extracted topics and subtopics for a given material.
- **Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "material_id": 1,
      "name": "Transaction Concept And Acid Properties",
      "description": "Academic topic covered in depth on Page 1.",
      "page_reference": 1,
      "subtopics": ["Transaction States", "ACID Properties", "Commit and Rollback"],
      "order": 1,
      "created_at": "2026-09-12T16:20:00Z"
    }
  ]
  ```

---

## 4. AI Tutor & RAG Endpoints

### `POST /api/tutor/ask`
Submits a student question to the RAG pipeline.
- **Request Body:**
  ```json
  {
    "question": "Explain ACID properties simply",
    "material_id": 1,
    "session_id": null,
    "prompt_mode": "explain_simply"
  }
  ```
- **Prompt Modes:** `standard`, `explain_simply`, `give_example`, `quiz_me`, `summarize`, `compare`
- **Response (200 OK):**
  ```json
  {
    "answer": "### 💡 Simple Explanation\n\nThink of this concept like...",
    "session_id": 1,
    "message_id": 2,
    "sources": [
      {
        "material_title": "DBMS Unit 3",
        "page_number": 1,
        "chunk_id": 1,
        "excerpt": "A transaction is a single logical unit of work that accesses and possibly updates..."
      }
    ],
    "prompt_mode": "explain_simply"
  }
  ```

---

## 5. Chat History Endpoints

### `GET /api/chat/sessions`
Lists all active or past study chat sessions.

### `GET /api/chat/sessions/{session_id}`
Returns complete chronologically ordered messages with source citations.
