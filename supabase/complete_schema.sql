-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.mistake_events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  qid text NOT NULL,
  concept_tag text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT mistake_events_pkey PRIMARY KEY (id),
  CONSTRAINT mistake_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.profiles (
  id uuid NOT NULL,
  locale text DEFAULT 'en'::text,
  created_at timestamp with time zone DEFAULT now(),
  display_name text,
  opt_out_leaderboard boolean DEFAULT false,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.quiz_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  quiz_json jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT quiz_sessions_pkey PRIMARY KEY (id),
  CONSTRAINT quiz_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.results (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  quiz_session_id uuid,
  user_id uuid,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  correct_answers integer NOT NULL,
  percent numeric NOT NULL,
  breakdown_json jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT results_pkey PRIMARY KEY (id),
  CONSTRAINT results_quiz_session_id_fkey FOREIGN KEY (quiz_session_id) REFERENCES public.quiz_sessions(id),
  CONSTRAINT results_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.tenses (
  id text NOT NULL,
  json_content jsonb NOT NULL,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT tenses_pkey PRIMARY KEY (id)
);
CREATE TABLE public.users (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  email text NOT NULL UNIQUE,
  locale character varying DEFAULT 'en'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  display_name text,
  opt_out_leaderboard boolean DEFAULT false,
  CONSTRAINT users_pkey PRIMARY KEY (id)
);