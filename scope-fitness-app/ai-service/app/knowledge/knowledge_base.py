"""
Dataset-backed knowledge base for the Scope AI service.

Loads the Open Food Facts foods and the Gym Exercises dataset (the same JSON
files seeded into the app database) and provides lightweight retrieval so the
chatbot can answer with REAL data:

- "how many calories in greek yogurt"  -> looks up the food, returns macros
- "best exercises for chest"           -> returns real exercises for that muscle
- "what can I train with a barbell"    -> filters by equipment

This works with no LLM key (deterministic retrieval) and is also used to build
grounding context for the LLM when a key is configured (RAG-lite).
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional

_DATA_DIR = Path(__file__).resolve().parent

_STOPWORDS = {
    "the", "a", "an", "of", "in", "on", "for", "to", "with", "and", "or",
    "how", "many", "much", "is", "are", "what", "whats", "calories", "calorie",
    "kcal", "protein", "carbs", "carb", "carbohydrates", "fat", "fats", "macro",
    "macros", "best", "good", "exercise", "exercises", "workout", "train",
    "training", "do", "i", "me", "my", "can", "give", "show", "some", "there",
    "have", "about", "per", "100g", "g", "gram", "grams", "serving",
}


def _tokens(text: str) -> List[str]:
    return [t for t in re.findall(r"[a-z0-9]+", text.lower()) if t not in _STOPWORDS]


class KnowledgeBase:
    def __init__(self) -> None:
        self.foods: List[Dict[str, Any]] = self._load("foods.json")
        self.exercises: List[Dict[str, Any]] = self._load("exercises.json")
        # precompute token sets
        for f in self.foods:
            f["_tokens"] = set(_tokens(f.get("name", "")))
        for e in self.exercises:
            blob = " ".join([e.get("name", ""), " ".join(e.get("targetMuscles", []) or []), e.get("equipment", "") or ""])
            e["_tokens"] = set(_tokens(blob))

    @staticmethod
    def _load(filename: str) -> List[Dict[str, Any]]:
        path = _DATA_DIR / filename
        if not path.exists():
            return []
        try:
            with path.open("r", encoding="utf-8") as fh:
                return json.load(fh)
        except Exception:
            return []

    # -- food search ----------------------------------------------------------
    def search_foods(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        q = set(_tokens(query))
        if not q:
            return []
        scored = []
        for f in self.foods:
            overlap = len(q & f["_tokens"])
            if overlap == 0:
                continue
            # prefer shorter, more exact names
            score = overlap * 10 - len(f["_tokens"]) * 0.1
            scored.append((score, f))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [f for _, f in scored[:limit]]

    # -- exercise search ------------------------------------------------------
    def search_exercises(self, query: str, limit: int = 6) -> List[Dict[str, Any]]:
        q = set(_tokens(query))
        if not q:
            return []
        scored = []
        for e in self.exercises:
            overlap = len(q & e["_tokens"])
            if overlap == 0:
                continue
            scored.append((overlap, e))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [e for _, e in scored[:limit]]

    # -- natural-language answers --------------------------------------------
    def food_answer(self, message: str) -> Optional[str]:
        matches = self.search_foods(message, limit=4)
        if not matches:
            return None
        top = matches[0]
        lines = [
            f"Here is what I have for \"{top['name']}\" (per {top.get('servingUnit', '100g')}): "
            f"{top['calories']} kcal, {top['protein']} g protein, "
            f"{top['carbs']} g carbs, {top['fat']} g fat."
        ]
        if len(matches) > 1:
            others = ", ".join(m["name"] for m in matches[1:])
            lines.append(f"Other close matches in the database: {others}.")
        return " ".join(lines)

    def exercise_answer(self, message: str) -> Optional[str]:
        matches = self.search_exercises(message, limit=6)
        if not matches:
            return None
        bullets = []
        for e in matches:
            muscles = ", ".join(e.get("targetMuscles", []) or []) or "general"
            equip = e.get("equipment") or "various"
            bullets.append(f"- {e['name']} (targets {muscles}; equipment: {equip})")
        header = "Here are exercises from the database that match your request:"
        return header + "\n" + "\n".join(bullets)

    # -- grounding context for the LLM ---------------------------------------
    def grounding(self, message: str) -> str:
        parts: List[str] = []
        foods = self.search_foods(message, limit=4)
        if foods:
            parts.append(
                "Relevant foods (per 100g) from the database:\n"
                + "\n".join(
                    f"- {f['name']}: {f['calories']} kcal, P{f['protein']} C{f['carbs']} F{f['fat']}"
                    for f in foods
                )
            )
        exercises = self.search_exercises(message, limit=6)
        if exercises:
            parts.append(
                "Relevant exercises from the database:\n"
                + "\n".join(
                    f"- {e['name']} ({', '.join(e.get('targetMuscles', []) or []) or 'general'}; {e.get('equipment') or 'various'})"
                    for e in exercises
                )
            )
        return "\n\n".join(parts)

    @property
    def stats(self) -> Dict[str, int]:
        return {"foods": len(self.foods), "exercises": len(self.exercises)}


# module-level singleton
KB = KnowledgeBase()
