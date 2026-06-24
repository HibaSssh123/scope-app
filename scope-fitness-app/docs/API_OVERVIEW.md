# API Overview

Swagger is available at `/docs` when backend is running.

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

## Profile

- `GET /profiles/me`
- `PUT /profiles/me`

## Dashboard

- `GET /dashboard/me`

## Workouts

- `GET /workouts/exercises`
- `POST /workouts/exercises` admin/coach
- `GET /workouts/programs`
- `POST /workouts/programs` coach/admin
- `POST /workouts/logs`
- `GET /workouts/logs/me`

## Nutrition

- `GET /nutrition/foods`
- `POST /nutrition/foods`
- `POST /nutrition/meals`
- `GET /nutrition/meals/me`
- `GET /nutrition/summary/me`

## Progress

- `POST /progress/weight`
- `GET /progress/weight/me`
- `POST /progress/photos`
- `GET /progress/photos/me`
- `POST /progress/measurements`

## Coach

- `GET /coaches/clients`
- `POST /coaches/assign`
- `POST /coaches/feedback`
- `GET /coaches/client/:clientId/overview`

## AI

- `POST /ai/chat`
- `POST /ai/workout-advice`
- `POST /ai/nutrition-advice`
- `POST /ai/progress-analysis`

## Subscriptions

- `GET /subscriptions/status`
- `POST /subscriptions/start-trial`
- `POST /subscriptions/subscribe`
- `POST /subscriptions/cancel`

## Admin

- `GET /admin/stats`
- `GET /admin/users`
