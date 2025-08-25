const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  console.log('Checking current schema...');
  
  // Check if we have the results table
  try {
    const { data, error } = await supabase
      .from('results')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('Results table error:', error.message);
    } else {
      console.log('Results table exists, sample data:', data);
    }
  } catch (e) {
    console.log('Error checking results table:', e.message);
  }
  
  // Check table info
  try {
    const { data: tables, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (error) {
      console.log('Tables query error:', error.message);
    } else {
      console.log('Available tables:', tables.map(t => t.table_name));
    }
  } catch (e) {
    console.log('Error checking tables:', e.message);
  }
}

checkSchema().then(() => {
  console.log('Schema check complete');
  process.exit(0);
}).catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
