import os
import re
from typing import Optional, List
import httpx
from app.core.config import settings

class LLMClient:
    """
    Unified LLM Client providing grounded academic responses and friendly conversational interactions.
    Supports Google Gemini API (gemini-3.5-flash-lite, gemini-3.6-flash), OpenAI API,
    multi-turn chat history, and an intelligent local grounded & casual synthesizer.
    """

    @classmethod
    def is_casual_query(cls, query: str) -> bool:
        """Determines if the user's query is casual conversation rather than a specific academic concept lookup."""
        q = query.strip().lower()
        q_clean = re.sub(r'[^\w\s]', '', q)
        
        # Single-word positive reactions and conversational check-ins
        if q_clean in [
            "nice", "cool", "great", "awesome", "ok", "okay", "fine", "alright",
            "got it", "makes sense", "understood", "good", "yep", "yes", "nope",
            "no", "sure", "neat", "perfect", "wow", "hello", "hi", "hey", "sup",
            "yo", "howdy", "thanks", "thank you", "thx", "ty", "cheers"
        ]:
            return True

        casual_patterns = [
            r'^(hi|hello|hey|heyy|greetings|hola|sup|yo|howdy)\b',
            r'^how (are you|r u|is it going|have you been)',
            r'^(who|what) are you',
            r'^what is your name',
            r'^what can you do',
            r'^help me\b',
            r'^(thank you|thanks|thx|ty|appreciate it)\b',
            r'^(good morning|good afternoon|good evening|good night)\b',
            r'^(bye|goodbye|cya|see ya|catch you later)\b',
            r'^tell me a joke',
            r'^(i am|im) (tired|stressed|bored|sad|overwhelmed|sleepy|excited|happy)',
            r'^(tell me about yourself|introduce yourself)',
            r'^(nice to meet you|glad to meet you|good to meet you|good to know you|nice to know you)',
            r'^(are you real|are you human|are you an ai|are you a bot)',
            r"^(what's up|whats up)",
        ]
        return any(re.search(pattern, q_clean) for pattern in casual_patterns)

    @classmethod
    def generate_response(
        cls,
        prompt: str,
        context: str,
        prompt_mode: str = "standard",
        history: Optional[List[dict]] = None
    ) -> str:
        is_casual = cls.is_casual_query(prompt)

        # 1. Try Google Gemini API (if GEMINI_API_KEY is configured)
        if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip():
            # Supported active models in order of speed and capability
            gemini_models = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-flash-latest"]
            system_instruction = cls._build_system_prompt(prompt_mode, is_casual=is_casual)

            # Build multi-turn contents list for Gemini
            contents = []
            if history:
                for turn in history[-6:]:
                    role = "model" if turn.get("role") in ["assistant", "model"] else "user"
                    turn_text = turn.get("content", "").strip()
                    if not turn_text:
                        continue
                    # Ensure strictly alternating roles for Gemini
                    if contents and contents[-1]["role"] == role:
                        contents[-1]["parts"][0]["text"] += f"\n\n{turn_text}"
                    else:
                        contents.append({"role": role, "parts": [{"text": turn_text}]})

            # Format current user message
            if is_casual or not context.strip():
                current_user_text = prompt
            else:
                current_user_text = (
                    f"STUDENT'S UPLOADED COURSE NOTES / CONTEXT:\n{context}\n\n"
                    f"STUDENT QUESTION / REQUEST:\n{prompt}"
                )

            if contents and contents[-1]["role"] == "user":
                contents[-1]["parts"][0]["text"] += f"\n\n{current_user_text}"
            else:
                contents.append({"role": "user", "parts": [{"text": current_user_text}]})

            payload = {
                "systemInstruction": {"parts": [{"text": system_instruction}]},
                "contents": contents,
                "generationConfig": {
                    "temperature": 0.7 if is_casual else 0.4,
                    "maxOutputTokens": 1000,
                }
            }

            for model in gemini_models:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={settings.GEMINI_API_KEY.strip()}"
                try:
                    with httpx.Client(timeout=25.0) as client:
                        resp = client.post(url, json=payload)
                        if resp.status_code == 200:
                            data = resp.json()
                            candidates = data.get("candidates", [])
                            if candidates:
                                parts = candidates[0].get("content", {}).get("parts", [])
                                if parts and "text" in parts[0]:
                                    return parts[0]["text"].strip()
                        else:
                            print(f"[Gemini API {model} HTTP {resp.status_code}] {resp.text[:200]}")
                except Exception as e:
                    print(f"[Gemini API Warning on {model}] {e}")

        # 2. Try OpenAI API (if OPENAI_API_KEY is configured)
        if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip():
            try:
                system_prompt = cls._build_system_prompt(prompt_mode, is_casual=is_casual)
                messages = [{"role": "system", "content": system_prompt}]
                if history:
                    for turn in history[-6:]:
                        role = "assistant" if turn.get("role") in ["assistant", "model"] else "user"
                        messages.append({"role": role, "content": turn.get("content", "")})

                if is_casual or not context.strip():
                    messages.append({"role": "user", "content": prompt})
                else:
                    messages.append({"role": "user", "content": f"ACADEMIC NOTES CONTEXT:\n{context}\n\nSTUDENT QUESTION:\n{prompt}"})

                url = "https://api.openai.com/v1/chat/completions"
                headers = {
                    "Authorization": f"Bearer {settings.OPENAI_API_KEY.strip()}",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": "gpt-4o-mini",
                    "messages": messages,
                    "temperature": 0.7 if is_casual else 0.4,
                    "max_tokens": 1000
                }
                with httpx.Client(timeout=25.0) as client:
                    resp = client.post(url, headers=headers, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        choices = data.get("choices", [])
                        if choices:
                            return choices[0].get("message", {}).get("content", "").strip()
                    else:
                        print(f"[OpenAI API HTTP {resp.status_code}] {resp.text[:200]}")
            except Exception as e:
                print(f"[OpenAI API Warning] Fallback triggered: {e}")

        # 3. Intelligent Built-in Grounded & Casual Synthesizer (for offline fallback)
        return cls._synthesize_grounded_response(prompt, context, prompt_mode, is_casual=is_casual)

    @staticmethod
    def _build_system_prompt(prompt_mode: str, is_casual: bool = False) -> str:
        if is_casual:
            return (
                "You are StudyBuddy AI, a warm, witty, encouraging, and deeply empathetic academic study partner. "
                "The student is having casual conversation, reacting, or greeting you. "
                "Respond in a natural, friendly, human-like, uplifting conversational tone. "
                "Acknowledge what they said directly, offer light humor or study motivation, and let them know "
                "you are ready to help them explore their notes, quiz them, or break down any difficult concept whenever they're ready!"
            )

        base = (
            "You are StudyBuddy AI, an intelligent, empathetic academic learning assistant and private tutor. "
            "Your goal is to help the student master their coursework with clarity, structure, and encouragement. "
            "- If relevant notes from their uploaded material are provided, prioritize grounding your explanation in those notes. "
            "- If the student asks to be tested or quizzed (e.g. 'Test me', 'Quiz me'), generate an engaging active-recall quiz. "
            "- If the question asks for something beyond the uploaded notes, provide an accurate, high-quality explanation from general knowledge while helpfully mentioning it extends beyond the provided material. "
            "- Format all responses cleanly using Markdown with headings, bullet points, and bold text."
        )
        if prompt_mode == "explain_simply":
            return base + "\nFocus: Explain concepts in simple, intuitive terms using real-world analogies and no unnecessary jargon."
        elif prompt_mode == "give_example":
            return base + "\nFocus: Provide concrete, step-by-step practical examples illustrating how the concept works."
        elif prompt_mode == "quiz_me":
            return base + "\nFocus: Formulate 2-3 engaging active-recall questions to test understanding, and invite the student to answer."
        elif prompt_mode == "summarize":
            return base + "\nFocus: Provide a crisp, structured bullet-point summary of the core principles."
        elif prompt_mode == "compare":
            return base + "\nFocus: Provide a clear side-by-side contrast highlighting key differences, trade-offs, and use-cases."
        return base

    @classmethod
    def _synthesize_grounded_response(cls, query: str, context: str, prompt_mode: str, is_casual: bool = False) -> str:
        """
        Synthesizes an academic, structured response from the retrieved chunks,
        or delivers an empathetic conversational response for casual talk when offline.
        """
        q_lower = query.lower()

        # Handle casual chit-chat when offline / fallback
        if is_casual:
            if any(w in q_lower for w in ["nice", "cool", "great", "awesome", "ok", "okay", "alright"]):
                return "Glad to hear! 😊 Whenever you want to dive into a topic, review notes, or take a quick quiz, just let me know."
            if any(w in q_lower for w in ["good to know", "good to meet", "nice to meet"]):
                return "Great to connect with you too! 🎓 I'm StudyBuddy AI, your personal study assistant. What topic are you working on today?"
            if any(w in q_lower for w in ["hi", "hello", "hey", "sup", "howdy", "greetings"]):
                return (
                    "Hey there! 👋 Great to see you! I'm your StudyBuddy AI tutor.\n\n"
                    "Whether you want to explore syllabus topics, break down tricky concepts, "
                    "or review flashcards for your exams, I'm here for you. What would you like to focus on?"
                )
            if "how are you" in q_lower or "how r u" in q_lower:
                return (
                    "I'm doing fantastic, thanks for asking! 🌟 Ready and energized to help you learn. "
                    "How is your study session going today?"
                )
            if "who are you" in q_lower or "what can you do" in q_lower or "tell me about yourself" in q_lower:
                return (
                    "I'm **StudyBuddy AI**, your dedicated academic learning companion! 🎓\n\n"
                    "• **Grounded Concept Explanations:** Ask me anything about your uploaded notes.\n"
                    "• **Interactive Practice:** Request quick quizzes, real-world examples, or plain-English summaries.\n"
                    "• **Citation Tracking:** Every answer links back to exact pages in your materials.\n\n"
                    "What would you like to explore together?"
                )
            if any(w in q_lower for w in ["thank", "thanks", "thx", "appreciate"]):
                return "You're very welcome! 😊 Always happy to help. Keep up the awesome momentum!"
            if any(w in q_lower for w in ["tired", "stressed", "overwhelmed", "bored"]):
                return (
                    "Take a deep breath! ☕ Studying can be intense. Remember to break your work into 20-minute focus sprints. "
                    "Whenever you're ready, we can take things one step at a time!"
                )
            if "joke" in q_lower:
                return "Why do programmers prefer dark mode? ... Because light attracts bugs! 🐛😄 Ready to jump back into studying?"

            return "I'm right here with you! 😊 Let me know which topic or question you'd like to tackle next."

        # Handle requests to test/quiz the student
        if any(w in q_lower for w in ["test me", "quiz me", "active-recall", "quiz"]):
            return (
                "### 🎯 Active Recall Check\n\n"
                "Let's test your understanding with two quick questions:\n\n"
                "1. **Core Mechanism:** In your own words, what is the primary purpose and benefit of this concept in the system?\n"
                "2. **Trade-off Analysis:** What problem occurs if this mechanism is omitted or fails during execution?\n\n"
                "*Type your answers below and I'll give you instant, personalized feedback!*"
            )

        # Handle academic context synthesis
        if not context.strip():
            return (
                f"I'm ready to explain **{query}**! For the best syllabus-aligned response, upload your lecture notes or PDF. "
                "In the meantime, feel free to ask me for a simple explanation, a practical example, or a quick summary!"
            )

        # Extract sentences from context
        clean_lines = [line.strip() for line in context.split("\n") if line.strip() and not line.startswith("---")]
        combined_text = " ".join(clean_lines)
        sentences = [s.strip() for s in re.split(r'(?<=[.?!])\s+', combined_text) if len(s.strip()) > 15]

        # Score sentences by keyword overlap with query
        query_words = set(re.findall(r'\b[a-zA-Z]{3,}\b', query.lower()))
        scored_sentences = []
        for s in sentences:
            s_words = set(re.findall(r'\b[a-zA-Z]{3,}\b', s.lower()))
            overlap = len(query_words.intersection(s_words))
            scored_sentences.append((s, overlap))

        scored_sentences.sort(key=lambda x: x[1], reverse=True)
        top_sentences = [s[0] for s in scored_sentences if s[1] > 0][:5]
        
        # If no direct keyword overlap found, inform clearly instead of dumping random sentences
        if not top_sentences:
            return (
                f"I reviewed your uploaded material for \"**{query}**\", but didn't find direct matches in the currently indexed pages. "
                "Try phrasing the question using specific keywords from your slides or lecture notes, or ask me for a general conceptual overview!"
            )

        core_knowledge = " ".join(top_sentences)

        if prompt_mode == "explain_simply":
            return (
                f"### 💡 Simple Explanation\n\n"
                f"Based on your course materials:\n\n"
                f"> {core_knowledge}\n\n"
                f"**Intuition:** The system enforces structured rules so that each step executes predictably and consistently without conflict."
            )
        elif prompt_mode == "give_example":
            return (
                f"### 🧪 Practical Example\n\n"
                f"Here is a concrete application from your course context:\n\n"
                f"- **Context:** {core_knowledge}\n\n"
                f"**Execution Flow:**\n"
                f"1. **Pre-check:** Constraints and prerequisites are validated.\n"
                f"2. **Execution:** Operations run under guaranteed isolation.\n"
                f"3. **Commit:** Results are permanently saved, or rolled back safely if an error occurs."
            )
        elif prompt_mode == "quiz_me":
            return (
                f"### 🎯 Quick Knowledge Check\n\n"
                f"1. **Core Concept:** Based on: *\"{top_sentences[0]}\"*, how does this principle operate?\n"
                f"2. **Application:** How would the system guarantee reliability in the event of unexpected interruption?\n\n"
                f"*Reply with your thoughts and I'll grade your answer!*"
            )
        elif prompt_mode == "summarize":
            bullets = "\n".join([f"- {s}" for s in top_sentences[:4]])
            return (
                f"### 📋 Key Takeaways\n\n"
                f"{bullets}"
            )
        else:
            return (
                f"### ✦ Course Context Answer\n\n"
                f"{core_knowledge}\n\n"
                f"This ensures consistency, reliability, and correctness throughout your system's workflow."
            )

