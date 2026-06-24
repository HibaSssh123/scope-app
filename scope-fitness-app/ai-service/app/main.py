from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import AiRequest, AiResponse
from app.services.llm_service import LlmService
from app.services.safety import needs_medical_disclaimer, disclaimer
from app.knowledge.knowledge_base import KB

app = FastAPI(title="Scope Fitness AI Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
llm = LlmService()


@app.get("/health")
def health():
    return {"status": "ok", "service": "scope-ai-service", "datasets": KB.stats}


def respond(req: AiRequest, forced_intent: str | None = None):
    intent = forced_intent or req.intent or "chat"
    answer, provider = llm.answer(req.message, intent, req.context)
    notice = disclaimer() if needs_medical_disclaimer(req.message) else None
    if notice:
        answer = f"{answer}\n\nSafety note: {notice}"
    return AiResponse(answer=answer, provider=provider, safety_notice=notice)


@app.post("/ai/chat", response_model=AiResponse)
def chat(req: AiRequest):
    return respond(req)


@app.post("/ai/workout-advice", response_model=AiResponse)
def workout_advice(req: AiRequest):
    return respond(req, "workout_advice")


@app.post("/ai/nutrition-advice", response_model=AiResponse)
def nutrition_advice(req: AiRequest):
    return respond(req, "nutrition_advice")


@app.post("/ai/progress-analysis", response_model=AiResponse)
def progress_analysis(req: AiRequest):
    return respond(req, "progress_analysis")


@app.get("/ai/search/foods")
def search_foods(q: str, limit: int = 8):
    return {"results": [
        {k: v for k, v in f.items() if not k.startswith("_")}
        for f in KB.search_foods(q, limit)
    ]}


@app.get("/ai/search/exercises")
def search_exercises(q: str, limit: int = 10):
    return {"results": [
        {k: v for k, v in e.items() if not k.startswith("_")}
        for e in KB.search_exercises(q, limit)
    ]}
