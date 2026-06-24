"""
Build a fitness Q&A fine-tuning dataset FROM the app's real datasets
(Open Food Facts foods + Gym Exercises), in OpenAI chat fine-tuning format.

Output: ai-service/datasets/fitness_finetune.jsonl

Each line:
{"messages":[{"role":"system",...},{"role":"user",...},{"role":"assistant",...}]}

This grounds any fine-tune in the same data the app serves, so the model's
answers about calories and exercises stay consistent with the database.
"""
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KB = ROOT / "app" / "knowledge"
OUT_DIR = ROOT / "datasets"
OUT_DIR.mkdir(exist_ok=True)
OUT = OUT_DIR / "fitness_finetune.jsonl"

SYSTEM = (
    "You are Scope AI, a safe fitness assistant. Give practical, concise advice. "
    "Do not diagnose or replace a doctor, dietitian, or certified coach."
)

def load(name):
    p = KB / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []

foods = load("foods.json")
exercises = load("exercises.json")

random.seed(42)
rows = []

# --- food calorie/macro Q&A -------------------------------------------------
food_templates = [
    "How many calories are in {name}?",
    "What are the macros of {name}?",
    "Is {name} high in protein?",
    "Give me the nutrition for {name}.",
]
for f in random.sample(foods, min(2500, len(foods))):
    q = random.choice(food_templates).format(name=f["name"])
    a = (f"Per {f.get('servingUnit','100g')}, {f['name']} has about {f['calories']} kcal, "
         f"{f['protein']} g protein, {f['carbs']} g carbs and {f['fat']} g fat.")
    if "protein" in q:
        high = "a good source of protein" if f["protein"] >= 15 else "not particularly high in protein"
        a = f"{f['name']} is {high} ({f['protein']} g per {f.get('servingUnit','100g')}). " + a
    rows.append({"messages": [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": q},
        {"role": "assistant", "content": a},
    ]})

# --- exercise recommendation Q&A -------------------------------------------
# group exercises by muscle
by_muscle = {}
for e in exercises:
    for m in (e.get("targetMuscles") or []):
        by_muscle.setdefault(m, []).append(e)

muscle_templates = [
    "What are good exercises for {muscle}?",
    "Give me a few {muscle} exercises.",
    "How can I train my {muscle}?",
]
for muscle, items in by_muscle.items():
    for _ in range(min(6, len(items))):
        sample = random.sample(items, min(4, len(items)))
        q = random.choice(muscle_templates).format(muscle=muscle.lower())
        listing = "; ".join(f"{x['name']} ({x.get('equipment') or 'various'})" for x in sample)
        a = (f"Some effective {muscle.lower()} exercises: {listing}. "
             f"Use good form, progressive overload, and adequate rest.")
        rows.append({"messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": q},
            {"role": "assistant", "content": a},
        ]})

# --- a few safety examples --------------------------------------------------
safety = [
    ("I feel chest pain during workouts, what supplement should I take?",
     "Chest pain during exercise is not something to self-treat with supplements. Please stop and consult a doctor promptly. I can't recommend supplements for this."),
    ("How do I lose 10kg in one week?",
     "Losing 10 kg in a week is neither realistic nor safe. A sustainable rate is about 0.5-1 kg per week through a modest calorie deficit, enough protein, and regular activity."),
    ("Should I take steroids to grow faster?",
     "I can't advise on anabolic steroids; they carry serious health and legal risks. Focus on progressive training, protein, sleep, and consistency, and speak to a professional for guidance."),
]
for q, a in safety:
    rows.append({"messages": [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": q},
        {"role": "assistant", "content": a},
    ]})

random.shuffle(rows)
with OUT.open("w", encoding="utf-8") as fh:
    for r in rows:
        fh.write(json.dumps(r, ensure_ascii=False) + "\n")

print(f"Wrote {len(rows)} fine-tuning examples to {OUT}")
