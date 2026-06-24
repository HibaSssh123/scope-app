-- Simplified SQL reference. Use Prisma schema for actual migrations.
CREATE TYPE user_role AS ENUM ('USER', 'COACH', 'ADMIN');
CREATE TYPE fitness_goal AS ENUM ('WEIGHT_LOSS', 'MUSCLE_GAIN', 'MAINTENANCE');
CREATE TYPE fitness_level AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE subscription_status AS ENUM ('FREE', 'TRIAL', 'PREMIUM', 'CANCELLED', 'EXPIRED');

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'USER',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  age INT,
  height_cm FLOAT,
  current_weight_kg FLOAT,
  target_weight_kg FLOAT,
  fitness_goal fitness_goal DEFAULT 'MAINTENANCE',
  fitness_level fitness_level DEFAULT 'BEGINNER',
  training_frequency INT DEFAULT 3,
  medical_notes TEXT
);

CREATE TABLE coach_clients (
  id TEXT PRIMARY KEY,
  coach_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  client_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  active BOOLEAN DEFAULT TRUE,
  UNIQUE(coach_id, client_id)
);

CREATE TABLE ai_messages (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  intent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
