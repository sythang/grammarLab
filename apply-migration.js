const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('Applying schema migration...');
  
  const migrationSQL = `
    -- Create profiles table that links to auth.users
    CREATE TABLE IF NOT EXISTS profiles (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      locale TEXT DEFAULT 'en',
      display_name TEXT,
      opt_out_leaderboard BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Add missing columns to results table  
    ALTER TABLE results ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    ALTER TABLE results ADD COLUMN IF NOT EXISTS total_questions INTEGER;
    ALTER TABLE results ADD COLUMN IF NOT EXISTS correct_answers INTEGER;
    ALTER TABLE results ADD COLUMN IF NOT EXISTS percent NUMERIC(5,2);

    -- Create indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_results_user_id ON results(user_id);
    CREATE INDEX IF NOT EXISTS idx_results_created_at ON results(created_at);
  `;

  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });
    
    if (error) {
      console.error('Migration error:', error);
    } else {
      console.log('Migration applied successfully:', data);
    }
  } catch (e) {
    console.error('Error applying migration:', e.message);
  }
}

applyMigration().then(() => {
  console.log('Migration complete');
  process.exit(0);
}).catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
