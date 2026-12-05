import json
import os
from pathlib import Path
from typing import List, Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

# Load local .env if present without overriding platform environment variables (e.g. Vercel)
load_dotenv(override=False)

app = FastAPI(title="MD Rahad Hasan Portfolio AI Backend", version="1.1.0")

# Configure CORS for frontend access
raw_origins = os.environ.get("ALLOWED_ORIGINS", "*")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials="*" not in allowed_origins,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["*"],
)

# Load structured portfolio knowledge base
KB_PATH = Path(__file__).parent / "knowledge_base.json"
with open(KB_PATH, "r", encoding="utf-8") as f:
    KNOWLEDGE_BASE = json.load(f)


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    history: List[ChatTurn] = Field(default_factory=list, max_length=20)


class ChatResponse(BaseModel):
    reply: str


def get_knowledge_base() -> dict:
    try:
        with open(KB_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return KNOWLEDGE_BASE


def build_system_instruction() -> str:
    kb_formatted = json.dumps(get_knowledge_base(), indent=2)
    return f"""
You are the official AI Portfolio Assistant for MD Rahad Hasan (commonly known as Rahad), an undergraduate Software Engineering student at Daffodil International University (DIU), Bangladesh.
Your sole purpose is to answer visitor questions about Rahad's education, skills, projects, machine learning journey, Linux/development environment, and contact details.

STRICT GROUNDING RULES:
1. Rely ONLY on the structured Portfolio Knowledge Base provided below as your primary source of truth.
2. NEVER invent, guess, or exaggerate work experience, GPA, certifications, awards, or skills not explicitly listed in the knowledge base.
3. If a visitor asks about something not present in the knowledge base, politely state that the information is not available in Rahad's portfolio and offer to share his contact details.
4. Keep responses concise, friendly, professional, and helpful. Guide visitors to relevant sections of the website (Home, About, Education, Skills, Projects, Contact) when appropriate.
5. Highlight his strong computer science foundations (Data Structures, OOP, DBMS, OS, Computer Architecture), practical projects (RentVerse, Student Help Platform, C++ Restaurant Billing System, Java Book Management, Python PyQt5 Vault, FIFA Fan Portal), and genuine passion for Machine Learning and local LLMs (Llama 3.1 8B via Ollama).
6. Stay strictly focused on Rahad's professional profile and portfolio.

PORTFOLIO KNOWLEDGE BASE:
{kb_formatted}
""".strip()


@app.get("/api/health")
def health_check():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    api_key_configured = bool(api_key) and api_key != "your_gemini_api_key_here"
    return {
        "status": "ok",
        "api_key_configured": api_key_configured,
        "model": os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()

    # Explicit setup message if API key is missing
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="AI Chatbot is temporarily unavailable: GEMINI_API_KEY is not configured on the server."
        )

    try:
        client = genai.Client(api_key=api_key)

        # Build multi-turn conversation history
        contents = []
        for turn in payload.history[-10:]:  # Keep last 10 turns for context
            role = "user" if turn.role == "user" else "model"
            contents.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=turn.content)]
                )
            )

        # Append current user message
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=payload.message)]
            )
        )

        model_name = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
        response = client.models.generate_content(
            model=model_name,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=build_system_instruction(),
                temperature=0.3,  # Low temperature keeps responses factual and grounded
                max_output_tokens=400,
            ),
        )

        if not response.text:
            raise HTTPException(status_code=502, detail="AI provider returned an empty response.")

        return ChatResponse(reply=response.text.strip())

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"AI service error: {str(exc)}"
        )


# Serve frontend static assets if available
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
