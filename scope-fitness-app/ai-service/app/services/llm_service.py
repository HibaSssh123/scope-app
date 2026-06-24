import os
from typing import Any, Dict

from app.prompts.fitness_system_prompt import FITNESS_SYSTEM_PROMPT
from app.services.fallback_engine import fallback_answer
from app.knowledge.knowledge_base import KB

try:
    from openai import OpenAI
except Exception:  # openai optional at runtime
    OpenAI = None  # type: ignore


GITHUB_MODELS_BASE_URL = "https://models.inference.ai.azure.com"


class LlmService:
    def __init__(self):
        self.provider = os.getenv("AI_PROVIDER", "fallback")
        self.github_token = os.getenv("GITHUB_MODELS_TOKEN")
        self.model = os.getenv("AI_MODEL", "o4-mini")
        self.client = (
            OpenAI(base_url=GITHUB_MODELS_BASE_URL, api_key=self.github_token)
            if (OpenAI and self.github_token)
            else None
        )

    def answer(self, message: str, intent: str, context: Dict[str, Any] | None = None) -> tuple[str, str]:
        # Retrieve grounding from the datasets (RAG-lite) regardless of provider.
        grounding = KB.grounding(message)

        if self.provider == "github" and self.client:
            try:
                facts_block = ("Database facts you should use:\n" + grounding + "\n") if grounding else ""
                user_content = (
                    "Intent: " + str(intent) + "\n"
                    + "User context: " + str(context) + "\n"
                    + facts_block
                    + "Question: " + message
                )
                # o-series reasoning models reject custom temperature/top_p values,
                # so only the model + messages are sent.
                completion = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": FITNESS_SYSTEM_PROMPT},
                        {"role": "user", "content": user_content},
                    ],
                )
                content = completion.choices[0].message.content
                if content:
                    return content, "github"
            except Exception:
                pass

        # Fallback: deterministic, dataset-grounded answer.
        return fallback_answer(message, intent, context), "fallback"
