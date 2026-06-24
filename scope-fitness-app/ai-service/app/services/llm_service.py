import os
from typing import Any, Dict

from app.prompts.fitness_system_prompt import FITNESS_SYSTEM_PROMPT
from app.services.fallback_engine import fallback_answer
from app.knowledge.knowledge_base import KB

try:
    from openai import OpenAI
except Exception:  # openai optional at runtime
    OpenAI = None  # type: ignore


class LlmService:
    def __init__(self):
        self.provider = os.getenv("AI_PROVIDER", "fallback")
        self.openai_key = os.getenv("OPENAI_API_KEY")
        self.openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.client = OpenAI(api_key=self.openai_key) if (OpenAI and self.openai_key) else None

    def answer(self, message: str, intent: str, context: Dict[str, Any] | None = None) -> tuple[str, str]:
        # Retrieve grounding from the datasets (RAG-lite) regardless of provider.
        grounding = KB.grounding(message)

        if self.provider == "openai" and self.client:
            try:
                facts_block = ("Database facts you should use:\n" + grounding + "\n") if grounding else ""
                user_content = (
                    "Intent: " + str(intent) + "\n"
                    + "User context: " + str(context) + "\n"
                    + facts_block
                    + "Question: " + message
                )
                completion = self.client.chat.completions.create(
                    model=self.openai_model,
                    messages=[
                        {"role": "system", "content": FITNESS_SYSTEM_PROMPT},
                        {"role": "user", "content": user_content},
                    ],
                    temperature=0.4,
                )
                content = completion.choices[0].message.content
                if content:
                    return content, "openai"
            except Exception:
                pass

        # Fallback: deterministic, dataset-grounded answer.
        return fallback_answer(message, intent, context), "fallback"
