import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    
    // Get authenticated user
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    
    // Get recent quiz sessions
    const { data: recentSessions, error: sessionsError } = await supabase
      .from('quiz_sessions')
      .select('id, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (sessionsError) {
      throw sessionsError;
    }

    // Get results for these sessions
    const sessionIds = recentSessions?.map((s: any) => s.id) || [];
    const { data: resultsData, error: resultsError } = await supabase
      .from('results')
      .select('id, score, created_at, quiz_session_id')
      .in('quiz_session_id', sessionIds);
    
    if (resultsError) {
      throw resultsError;
    }
    
        // Get weakness areas (simplified - just get all mistakes for this user)
    const { data: weaknesses, error: weaknessError } = await supabase
      .from('mistake_events')
      .select('concept_tag')
      .eq('user_id', userId)
      .limit(50);
    
    if (weaknessError) {
      throw weaknessError;
    }
    
    // Calculate average score from results data
    const scores = resultsData?.map((r: any) => r.score) || [];
    const averageScore = scores.length > 0 
      ? scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length 
      : 0;
    
    // Group weaknesses by concept tag
    const conceptCounts: { [key: string]: number } = {};
    (weaknesses || []).forEach((w: any) => {
      conceptCounts[w.concept_tag] = (conceptCounts[w.concept_tag] || 0) + 1;
    });
    
    const topWeakConcepts = Object.entries(conceptCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([concept]) => concept);
    
    return NextResponse.json({
      recent_sessions: (recentSessions || []).length,
      average_score: Math.round(averageScore),
      weak_concepts: topWeakConcepts
    });

  } catch (error) {
    console.error('History summary error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch history summary' },
      { status: 500 }
    );
  }
}
