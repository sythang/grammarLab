import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error('Missing Supabase URL');
}

if (!supabaseKey) {
  throw new Error('Missing Supabase key');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database helper functions
export async function getUser(email: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw error;
  }
  
  return data;
}

export async function createUser(email: string, locale: string = 'en') {
  const { data, error } = await supabase
    .from('users')
    .insert({ email, locale })
    .select()
    .single();
  
  if (error) {
    throw error;
  }
  
  return data;
}

export async function saveMistakeEvents(userId: string, events: Array<{ qid: string; concept_tag: string }>) {
  const { error } = await supabase
    .from('mistake_events')
    .insert(
      events.map(event => ({
        user_id: userId,
        qid: event.qid,
        concept_tag: event.concept_tag
      }))
    );
  
  if (error) {
    throw error;
  }
}

export async function getUserMistakes(userId: string, limit: number = 100) {
  const { data, error } = await supabase
    .from('mistake_events')
    .select('concept_tag, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) {
    throw error;
  }
  
  return data;
}

export async function saveQuizSession(userId: string, quizJson: any) {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .insert({
      user_id: userId,
      quiz_json: quizJson
    })
    .select()
    .single();
  
  if (error) {
    throw error;
  }
  
  return data;
}

export async function saveQuizResult(quizSessionId: string, score: number, breakdownJson: any) {
  const { data, error } = await supabase
    .from('results')
    .insert({
      quiz_session_id: quizSessionId,
      score,
      breakdown_json: breakdownJson
    })
    .select()
    .single();
  
  if (error) {
    throw error;
  }
  
  return data;
}

export async function getTenseCard(tenseId: string) {
  const { data, error } = await supabase
    .from('tenses')
    .select('*')
    .eq('id', tenseId)
    .single();
  
  if (error) {
    throw error;
  }
  
  return data;
}

export async function saveTenseCard(tenseId: string, name: string, cardJson: any) {
  const { data, error } = await supabase
    .from('tenses')
    .upsert({
      id: tenseId,
      name,
      card_json: cardJson
    })
    .select()
    .single();
  
  if (error) {
    throw error;
  }
  
  return data;
}
