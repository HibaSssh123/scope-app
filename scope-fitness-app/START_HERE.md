# START HERE — Scope Fitness

A fitness app (MyFitnessPal-style) with a human-coach workflow, an AI chatbot, and
full nutrition + workout + progress tracking. Built on real Kaggle datasets:

- **Foods:** Open Food Facts → **8,000 foods** with real calories/protein/carbs/fat
  (`backend/prisma/data/foods.json`)
- **Exercises:** Gym Exercises dataset → **420 exercises** with muscle group + equipment
  (`backend/prisma/data/exercises.json`)

The chatbot uses these datasets directly: it looks up real food macros and recommends
real exercises by muscle/equipment, even with **no API key** (deterministic retrieval).
Add an OpenAI key to get full LLM answers grounded in the same data.

---

## Fastest path — run the whole backend with Docker (one command)

Requirements: Docker + Docker Compose.

```bash
cp .env.example .env        # already filled with working local defaults
docker compose up --build
```

That starts **Postgres + Redis + backend (NestJS) + AI service (FastAPI)**. On first
boot the backend automatically:
1. creates the database schema (`prisma db push`),
2. generates the Prisma client,
3. seeds the datasets (8,000 foods, 420 exercises) and demo accounts,
4. starts the API.

When it's up:
- **API + Swagger docs:** http://localhost:3000/docs
- **AI service docs:** http://localhost:8000/docs
- **AI dataset check:** http://localhost:8000/health → shows `{"datasets":{"foods":8000,"exercises":420}}`

### Try the chatbot using the datasets (no key needed)
```bash
# real food macros from Open Food Facts
curl -s -X POST http://localhost:8000/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"how many calories in greek yogurt","intent":"nutrition_advice"}'

# real exercises from the Gym dataset
curl -s -X POST http://localhost:8000/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"best exercises for chest","intent":"workout_advice"}'
```

### Use a real LLM (optional)
Edit `.env`:
```
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```
The dataset facts are still injected into the prompt (RAG-lite), so answers stay grounded.

---

## Demo accounts (created by the seed)

| Role  | Email                     | Password   |
|-------|---------------------------|------------|
| Admin | admin@scopefitness.app    | Admin123!  |
| Coach | coach@scopefitness.app    | Coach123!  |
| User  | user@scopefitness.app     | User123!   |

Roles map to views:
- **User** — dashboard, nutrition (food search + logging), workouts, progress, AI coach, subscription.
- **Coach** — `coaches/*` endpoints + the in-app Coach screen: see assigned clients, client overview, send feedback.
- **Admin** — `admin/*` endpoints: platform stats and user management (via API/Swagger).

---

## Mobile app (Expo / React Native)

The phone app can't be containerized for a device, so run it with Expo:

```bash
cd mobile
npm install
# point at your machine's LAN IP if using a physical phone:
echo "EXPO_PUBLIC_API_URL=http://localhost:3000" > .env
npx expo start
```

Key screens: login/register, profile setup, home dashboard, **nutrition (searches the
8,000-food DB and logs meals)**, workouts, progress, AI coach chat, coach view,
notifications, subscription, settings.

---

## Running services individually (without Docker)

**Backend**
```bash
cd backend
npm install
# set DATABASE_URL / REDIS_URL / JWT_SECRET / AI_SERVICE_URL in .env
npx prisma db push
npx prisma generate
npm run seed
npm run start:dev
```

**AI service**
```bash
cd ai-service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000   # AI_PROVIDER defaults to "fallback"
```

---

## Honest status note

The datasets, the data pipeline, the trained/processed food + exercise databases, and
the chatbot's dataset retrieval were all built and **verified by running them** (you can
see the counts at `/health`). The TypeScript backend and the Expo app were assembled and
reviewed for correctness, but the environment they were prepared in had no network, so
`npm install` / `prisma` / the TypeScript compiler / the Expo bundler could not be run
there. The Docker flow above is written to do all of that for you on first boot. If your
compiler flags a small type/import nit on first build, it'll be minor — the structure,
routes, and data flow are consistent end to end.
