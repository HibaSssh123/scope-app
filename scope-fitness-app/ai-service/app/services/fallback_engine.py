from typing import Any, Dict

from app.knowledge.knowledge_base import KB

NUTRITION_HINTS = ("calorie", "kcal", "protein", "carb", "fat", "macro", "nutrition", "how many", "how much")
EXERCISE_HINTS = ("exercise", "workout", "train", "muscle", "chest", "back", "legs", "biceps",
                  "triceps", "shoulders", "abs", "glutes", "quad", "hamstring", "calf", "lats",
                  "barbell", "dumbbell", "machine", "bodyweight", "cable")


def summarize_context(context: Dict[str, Any] | None) -> str:
    if not context:
        return ""
    profile = ((context.get("user") or {}).get("profile") or {}) if isinstance(context, dict) else {}
    goal = profile.get("fitnessGoal") or "your current goal"
    level = profile.get("fitnessLevel") or "your level"
    return f"Based on your goal ({goal}) and level ({level}), "


def _looks_like(text: str, hints) -> bool:
    t = text.lower()
    return any(h in t for h in hints)


def fallback_answer(message: str, intent: str, context: Dict[str, Any] | None = None) -> str:
    """
    Deterministic, dataset-grounded answers used when no LLM key is configured
    (or the LLM call fails). Pulls real foods/exercises from the datasets.
    """
    prefix = summarize_context(context)

    # 1) Try to answer directly from the datasets ----------------------------
    if intent == "nutrition_advice" or _looks_like(message, NUTRITION_HINTS):
        food = KB.food_answer(message)
        if food:
            return food

    if intent == "workout_advice" or _looks_like(message, EXERCISE_HINTS):
        ex = KB.exercise_answer(message)
        if ex:
            return ex

    # In plain chat, still try the data if the message clearly references it
    if intent == "chat":
        food = KB.food_answer(message)
        if food:
            return food
        ex = KB.exercise_answer(message)
        if ex:
            return ex

    # 2) Generic safe guidance ----------------------------------------------
    if intent == "workout_advice":
        return prefix + ("train 3-5 times per week, start with compound exercises, track sets/reps, "
                         "and increase difficulty slowly. Keep 1-2 rest days.")
    if intent == "nutrition_advice":
        return prefix + ("focus on protein in each meal, plenty of vegetables, enough water, and calories "
                         "adapted to your goal. Avoid extreme restrictions.")
    if intent == "progress_analysis":
        return prefix + ("compare weekly averages instead of daily changes. Track weight, photos, workouts, "
                         "sleep and nutrition consistency.")
    return prefix + ("stay consistent with workouts, nutrition and recovery. Ask a coach for personalized "
                     "changes when needed. You can also ask me about a food's calories or exercises for a muscle group.")
