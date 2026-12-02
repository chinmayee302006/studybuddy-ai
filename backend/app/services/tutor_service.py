from typing import Optional, List
from sqlalchemy.orm import Session

from app.models.chat import MessageRole
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.rag.retriever import retrieve_relevant_context
from app.ai.llm_client import LLMClient
from app.services.chat_service import ChatService

class TutorService:

    @staticmethod
    def answer_question(db: Session, request: ChatQueryRequest, user_id: int) -> ChatQueryResponse:
        # 1. Retrieve or create session
        session_id = request.session_id
        if not session_id:
            session = ChatService.create_session(
                db=db,
                user_id=user_id,
                material_id=request.material_id,
                title=f"Query: {request.question[:30]}..."
            )
            session_id = session.id

        # 2. Fetch prior conversation history before saving the current query
        prior_messages = ChatService.get_session_messages(db=db, session_id=session_id, user_id=user_id)
        history = [
            {"role": m.role.value, "content": m.content}
            for m in prior_messages[-8:]
        ]

        # 3. Record student's question in session
        ChatService.add_message(
            db=db,
            session_id=session_id,
            role=MessageRole.USER,
            content=request.question
        )

        # 4. Retrieve relevant chunks & source references
        is_casual = LLMClient.is_casual_query(request.question)
        if is_casual:
            context = ""
            sources = []
        else:
            # If asking to be tested / follow up, check if question or prior turn mentions concepts
            search_query = request.question
            if any(w in request.question.lower() for w in ["test me", "quiz me", "active recall", "quiz"]) and history:
                # Augment with previous assistant response topic if available
                last_assistant_msgs = [h["content"] for h in history if h["role"] in ["assistant", "model"]]
                if last_assistant_msgs:
                    search_query = f"{request.question} {last_assistant_msgs[-1][:120]}"

            context, sources = retrieve_relevant_context(
                db=db,
                query=search_query,
                material_id=request.material_id,
                user_id=user_id,
                top_k=4
            )

        # 5. Generate grounded academic answer with multi-turn history
        answer = LLMClient.generate_response(
            prompt=request.question,
            context=context,
            prompt_mode=request.prompt_mode or "standard",
            history=history
        )

        # 6. Record assistant's grounded answer and source citations
        assistant_msg = ChatService.add_message(
            db=db,
            session_id=session_id,
            role=MessageRole.ASSISTANT,
            content=answer,
            sources=sources
        )

        return ChatQueryResponse(
            answer=answer,
            session_id=session_id,
            message_id=assistant_msg.id,
            sources=sources,
            prompt_mode=request.prompt_mode or "standard"
        )

