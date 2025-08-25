-- Migration to update database schema for grammarLab
-- Add missing columns to existing tables

-- Add missing columns to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS opt_out_leaderboard BOOLEAN DEFAULT false;

-- Add missing columns to results table  
ALTER TABLE results ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE results ADD COLUMN IF NOT EXISTS total_questions INTEGER;
ALTER TABLE results ADD COLUMN IF NOT EXISTS correct_answers INTEGER;
ALTER TABLE results ADD COLUMN IF NOT EXISTS percent DECIMAL(5,2);

-- Update existing results to have user_id from quiz_sessions
UPDATE results 
SET user_id = quiz_sessions.user_id 
FROM quiz_sessions 
WHERE results.quiz_session_id = quiz_sessions.id 
AND results.user_id IS NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_results_user_id ON results(user_id);
CREATE INDEX IF NOT EXISTS idx_results_created_at ON results(created_at);
