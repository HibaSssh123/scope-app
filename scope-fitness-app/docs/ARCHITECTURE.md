# Scope Fitness App Architecture

## System overview

```txt
React Native Expo Mobile App
        |
        | HTTPS / REST JSON
        v
NestJS Backend API  ---- Redis Cache
        |
        | Prisma ORM
        v
PostgreSQL Database
        |
        | context request
        v
Python FastAPI AI Service ---- OpenAI / Hugging Face
```

## Backend modules

- AuthModule: register, login, JWT, roles
- UsersModule: current user, admin user list
- ProfilesModule: fitness profile setup
- CoachesModule: coach profile, clients, feedback
- WorkoutsModule: programs, workout days, exercises, logs
- NutritionModule: foods, meal logs, daily nutrition summary
- ProgressModule: weight, body measurements, progress photos
- AiModule: stores AI messages and calls FastAPI
- SubscriptionsModule: free plan, trial, premium status
- NotificationsModule: reminders and coach feedback notifications
- AdminModule: platform statistics
- DashboardModule: cached dashboard summary

## Roles

- USER: normal app user
- COACH: coach who follows clients
- ADMIN: platform administrator

## Data flow example: AI chat

1. User sends message from mobile AI chat screen.
2. NestJS validates JWT token.
3. Backend loads user profile, recent workout logs, nutrition logs and progress.
4. Backend sends context to FastAPI AI service.
5. AI service returns a safe fitness answer.
6. Backend stores user message and AI answer in PostgreSQL.
7. Mobile app displays answer.

## Deployment recommendation

- Railway PostgreSQL for database
- Railway Redis for cache
- Railway service for NestJS backend
- Railway service for FastAPI AI
- Expo Application Services for mobile app build
- Vercel only for future web admin dashboard
