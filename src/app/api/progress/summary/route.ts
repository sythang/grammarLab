import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { ProgressSummarySchema } from '@/types/progress';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Get timeline data - group by date (last 30 days)
    const { data: timelineData, error: timelineError } = await supabase
      .from('results')
      .select('created_at, percent')
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false });

    if (timelineError) {
      console.error('Error fetching timeline:', timelineError);
      return NextResponse.json(
        { error: 'Failed to fetch progress timeline' },
        { status: 500 }
      );
    }

    // Process timeline data - group by date and calculate daily averages
    const timelineMap = new Map<string, number[]>();
    timelineData?.forEach((result: any) => {
      const date = new Date(result.created_at).toISOString().split('T')[0];
      if (!timelineMap.has(date)) {
        timelineMap.set(date, []);
      }
      timelineMap.get(date)!.push(result.percent);
    });

    const timeline = Array.from(timelineMap.entries())
      .map(([date, scores]) => ({
        date,
        percent: Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100) / 100
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 30);

    // Get performance by tense - join with quiz_sessions to get topics
    const { data: resultsWithQuiz, error: tenseError } = await supabase
      .from('results')
      .select(`
        percent,
        quiz_sessions!inner(quiz_json)
      `)
      .eq('user_id', userId);

    if (tenseError) {
      console.error('Error fetching tense data:', tenseError);
      return NextResponse.json(
        { error: 'Failed to fetch tense progress' },
        { status: 500 }
      );
    }

    // Process tense data
    const tenseMap = new Map<string, { scores: number[], count: number }>();
    resultsWithQuiz?.forEach((result: any) => {
      const topics = result.quiz_sessions?.quiz_json?.meta?.topics || [];
      topics.forEach((tenseId: string) => {
        if (!tenseMap.has(tenseId)) {
          tenseMap.set(tenseId, { scores: [], count: 0 });
        }
        tenseMap.get(tenseId)!.scores.push(result.percent);
        tenseMap.get(tenseId)!.count += 1;
      });
    });

    const byTense = Array.from(tenseMap.entries())
      .map(([tenseId, data]) => ({
        tense_id: tenseId,
        attempts: data.count,
        avg_percent: Math.round((data.scores.reduce((sum, score) => sum + score, 0) / data.scores.length) * 100) / 100
      }))
      .sort((a, b) => a.avg_percent - b.avg_percent);

    // Get top problem concepts
    const { data: mistakeData, error: conceptError } = await supabase
      .from('mistake_events')
      .select('concept_tag, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (conceptError) {
      console.error('Error fetching concept data:', conceptError);
      return NextResponse.json(
        { error: 'Failed to fetch concept data' },
        { status: 500 }
      );
    }

    // Process concept data
    const conceptMap = new Map<string, { count: number, lastSeen: string }>();
    mistakeData?.forEach((mistake: any) => {
      if (!conceptMap.has(mistake.concept_tag)) {
        conceptMap.set(mistake.concept_tag, { count: 0, lastSeen: mistake.created_at });
      }
      conceptMap.get(mistake.concept_tag)!.count += 1;
      // Keep the most recent date
      if (new Date(mistake.created_at) > new Date(conceptMap.get(mistake.concept_tag)!.lastSeen)) {
        conceptMap.get(mistake.concept_tag)!.lastSeen = mistake.created_at;
      }
    });

    const topConcepts = Array.from(conceptMap.entries())
      .map(([conceptTag, data]) => ({
        concept_tag: conceptTag,
        wrong: data.count,
        last_seen: data.lastSeen
      }))
      .sort((a, b) => b.wrong - a.wrong)
      .slice(0, 10);

    // Get totals
    const { data: allResults, error: totalError } = await supabase
      .from('results')
      .select('percent, created_at')
      .eq('user_id', userId);

    if (totalError) {
      console.error('Error fetching totals:', totalError);
      return NextResponse.json(
        { error: 'Failed to fetch progress totals' },
        { status: 500 }
      );
    }

    const totals = {
      sessions: allResults?.length || 0,
      avg_percent: allResults && allResults.length > 0 
        ? Math.round((allResults.reduce((sum: number, r: any) => sum + r.percent, 0) / allResults.length) * 100) / 100
        : 0,
      last_result_at: allResults && allResults.length > 0 
        ? (allResults as any[]).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0].created_at
        : undefined
    };

    const response = {
      timeline,
      by_tense: byTense,
      top_concepts: topConcepts,
      totals
    };

    // Validate response
    const validatedResponse = ProgressSummarySchema.parse(response);
    return NextResponse.json(validatedResponse);

  } catch (error) {
    console.error('Error fetching progress summary:', error);
    return NextResponse.json(
      { error: 'Failed to fetch progress summary' },
      { status: 500 }
    );
  }
}
