# Scope Fitness App

Professional smart fitness mobile application starter built with the requested 2026 stack:

- **Mobile:** React Native + Expo
- **Backend:** Node.js + NestJS
- **Database:** PostgreSQL + Prisma
- **AI Module:** Python + FastAPI
- **Cache:** Redis
- **Auth:** JWT + role-based access control
- **LLM:** OpenAI or Hugging Face compatible architecture
- **Hosting:** Railway for backend/db/Redis/AI, Expo for mobile, Vercel optional for future dashboard

This package was rebuilt from your current fitness app idea and organized as a clean monorepo.

## Main features included

### User
- Register / login / JWT auth
- Profile setup: age, gender, height, weight, target weight, level, goal
- Workout programs and workout logs
- Nutrition and meal logging
- Weight, photo and body measurement progress tracking
- AI chat assistant
- Premium subscription status and 3-day trial
- Notifications

### Coach
- Coach profile
- Assigned clients
- Client progress visibility
- Coach feedback
- Create workout programs for clients

### Admin
- User management endpoints
- Coach/user/subscription statistics
- Activity overview

### AI Service
- FastAPI service
- Fitness system prompt
- AI chat endpoint
- Workout advice endpoint
- Nutrition advice endpoint
- Progress analysis endpoint
- Safety disclaimers for medical/risky questions
- Training/RAG preparation folder with sample dataset and preprocessing script

---

## Folder structure

```txt
scope-fitness-app/
├── backend/        # NestJS API + Prisma
├── mobile/         # React Native Expo app
├── ai-service/     # Python FastAPI AI module
├── database/       # SQL schema and notes
├── docs/           # Architecture and API documentation
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Fast local start with Docker

From the root folder:

```bash
cp .env.example .env
docker-compose up --build
```

Then open:

- Backend API: `http://localhost:3000`
- Swagger docs: `http://localhost:3000/docs`
- AI service: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

---

## Run backend manually

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run start:dev
```

Default seed accounts:

```txt
Admin: admin@scopefitness.app / Admin123!
Coach: coach@scopefitness.app / Coach123!
User: user@scopefitness.app / User123!
```

---

## Run AI service manually

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

The AI service works in fallback mode without an API key. Add `OPENAI_API_KEY` or Hugging Face configuration later for real LLM responses.

---

## Run mobile app

```bash
cd mobile
npm install
cp .env.example .env
npm run start
```

Then scan the Expo QR code using Expo Go.

For Android emulator:

```bash
npm run android
```

---

## Important note about AI training

A real fitness LLM cannot be fully “trained” from nothing inside a simple project ZIP. This project includes a professional AI architecture prepared for:

- OpenAI/Hugging Face integration
- Fine-tuning dataset preparation
- Fitness Q&A dataset structure
- RAG knowledge base preparation
- Preprocessing scripts

For a production AI, you should collect validated fitness/nutrition content, user-safe Q&A pairs, and coach-reviewed data.

---

## Next improvements

- Add real Stripe payment integration
- Add image upload with Cloudinary/S3
- Add push notifications with Expo Notifications
- Add web admin dashboard on Vercel
- Add RAG with vector database
- Add tests for all modules
- Add CI/CD deployment pipeline
