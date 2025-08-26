'use client';

import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SignOut() {
  const supabase = createClient();
  const router = useRouter();
  
  useEffect(() => {
    const signOut = async () => {
      try {
        // Sign out the user
        await supabase.auth.signOut();
        // Redirect to home page
        router.push('/');
      } catch (error) {
        console.error('Error signing out:', error);
        // Still redirect even if there's an error
        router.push('/');
      }
    };
    
    signOut();
  }, [supabase, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <p>Signing out...</p>
      </div>
    </div>
  );
}
