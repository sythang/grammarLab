# Deployment Guide

## 🚀 Deploying to Vercel

### Prerequisites
1. **Supabase Project**: Create at [supabase.com](https://supabase.com)
2. **Google AI API Key**: Get from [Google AI Studio](https://aistudio.google.com/app/apikey)
3. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)

### Step 1: Set up Supabase Database

1. Create a new Supabase project
2. Go to SQL Editor and run this schema:

```sql
-- Create profiles table that links to auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  locale TEXT DEFAULT 'en',
  display_name TEXT,
  opt_out_leaderboard BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create quiz_sessions table
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create results table
CREATE TABLE IF NOT EXISTS results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_session_id UUID REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  percent NUMERIC(5,2) NOT NULL,
  breakdown_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create mistake_events table
CREATE TABLE IF NOT EXISTS mistake_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  qid TEXT NOT NULL,
  concept_tag TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tenses table
CREATE TABLE IF NOT EXISTS tenses (
  id TEXT PRIMARY KEY,
  json_content JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_results_user_id ON results(user_id);
CREATE INDEX IF NOT EXISTS idx_results_created_at ON results(created_at);
CREATE INDEX IF NOT EXISTS idx_mistake_events_user_id ON mistake_events(user_id);
CREATE INDEX IF NOT EXISTS idx_mistake_events_concept_tag ON mistake_events(concept_tag);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE mistake_events ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own quiz sessions" ON quiz_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz sessions" ON quiz_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own results" ON results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own results" ON results FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own mistake events" ON mistake_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own mistake events" ON mistake_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Tenses table is public read-only
CREATE POLICY "Anyone can view tenses" ON tenses FOR SELECT TO public USING (true);
```

3. Enable Authentication in Supabase:
   - Go to Authentication > Settings
   - Enable Email authentication
   - Configure site URL to your Vercel domain

### Step 2: Deploy to Vercel

1. **Push to GitHub** (if not already done):
   ```bash
   git push -f origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will auto-detect Next.js

3. **Set Environment Variables** in Vercel Dashboard:
   ```
   GOOGLE_API_KEY=your_google_api_key_here
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Deploy**: Vercel will automatically deploy your app

### Step 3: Configure Supabase for Production

1. In Supabase Project Settings > API:
   - Copy your project URL and anon key to Vercel

2. In Supabase Authentication > URL Configuration:
   - Add your Vercel domain: `https://your-app.vercel.app`
   - Add redirect URLs: `https://your-app.vercel.app/auth/callback`

### Step 4: Test Deployment

1. Visit your Vercel URL
2. Test user registration/login
3. Try generating a quiz
4. Check database entries in Supabase

## 🔧 Local Development Setup

1. **Clone and install**:
   ```bash
   git clone https://github.com/sythang/grammarLab.git
   cd grammarLab
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your actual keys
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

## 🚨 Security Checklist

- ✅ No hardcoded secrets in code
- ✅ Environment variables used for all sensitive data
- ✅ .env.local in .gitignore
- ✅ Supabase RLS policies enabled
- ✅ Clean git history

## 📦 What's Included

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: API routes with Zod validation
- **Database**: Supabase with Row Level Security
- **Authentication**: Supabase Auth
- **AI**: Google Gemini for quiz generation and grading
- **Deployment**: Vercel-ready configuration
