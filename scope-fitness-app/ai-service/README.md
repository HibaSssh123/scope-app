# Scope AI Service

FastAPI service for the Scope Fitness App AI assistant.

## Run

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `POST /ai/chat`
- `POST /ai/workout-advice`
- `POST /ai/nutrition-advice`
- `POST /ai/progress-analysis`

## OpenAI mode

In `.env`:

```txt
AI_PROVIDER=openai
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4o-mini
```

Without an API key, the service uses a safe fallback engine.
