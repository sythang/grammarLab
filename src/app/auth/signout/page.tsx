'use client';

import { createClient } from '@/lib/supabase-browser';
import { redirect } from 'next/navigation';

export default async function SignOut() {
  const supabase = createClient();
  
  // Sign out the user
  await supabase.auth.signOut();
  
  // Redirect to home page
  redirect('/');
}
