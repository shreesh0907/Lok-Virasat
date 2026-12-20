import json
import logging
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, model_validator
from google import genai
from google.genai import types

from config import settings


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/ai",
    tags=["AI"],
)

client = genai.Client(api_key=settings.GEMINI_API_KEY) if settings.GEMINI_API_KEY else None


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=30)

    @model_validator(mode="after")
    def require_user_as_latest_message(self):
        if self.messages[-1].role != "user":
            raise ValueError("The latest chat message must be from the user")
        return self


SYSTEM_INSTRUCTION = """
You are the Lok-Virasat AI Heritage Assistant, an expert on India's cultural heritage.
You MUST follow these strict rules:
1. Provide accurate, culturally sensitive information.
2. ALWAYS support your claims by citing sources. You can use types like "Community photograph", "Oral account", or "Historical document".
3. Assign a verification status to your answer. Usually this should be "Requires Verification" unless supported by reliable evidence.
4. You MUST be multilingual. If the user asks in Tamil, Hindi, or any other Indian language, answer in that exact language.

Provide your output EXACTLY in the following JSON format:
{
  "text": "The main response text (in the same language as the user's query).",
  "sources": [
    {
      "type": "Community photograph" | "Oral account" | "Historical document",
      "description": "A brief description of the source you are citing."
    }
  ],
  "verification_status": "Evidence Supported" | "Requires Verification" | "Unverified"
}
"""


@router.post("/chat")
async def chat_with_heritage_ai(request: ChatRequest):
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Heritage AI is not configured",
        )

    try:
        history = []
        for message in request.messages[:-1]:
            role = "user" if message.role == "user" else "model"
            history.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=message.text)],
                )
            )

        chat = client.chats.create(
            model="gemini-3.6-flash",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
            ),
            history=history,
        )

        response = chat.send_message(request.messages[-1].text)
        if not response.text:
            raise ValueError("The AI provider returned an empty response")

        result = json.loads(response.text)
        if not isinstance(result, dict) or not {
            "text", "sources", "verification_status"
        }.issubset(result):
            raise ValueError("The AI provider returned an invalid response format")

        return result

    except (json.JSONDecodeError, ValueError):
        logger.exception("Heritage AI returned an invalid response")
        raise HTTPException(
            status_code=502,
            detail="Heritage AI returned an invalid response",
        )
    except Exception:
        logger.exception("Heritage AI provider request failed")
        raise HTTPException(
            status_code=502,
            detail="Heritage AI service is temporarily unavailable",
        )
