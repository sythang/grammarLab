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
    
    // Get most common mistakes in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data: mistakes, error } = await supabase
      .from('mistake_events')
      .select('concept_tag')
      .eq('user_id', userId)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .limit(100);
    
    if (error) {
      throw error;
    }
    
    // Get top 3-5 most problematic concepts
    // Group mistakes by concept tag and count them
    const conceptCounts: { [key: string]: number } = {};
    (mistakes || []).forEach((m: any) => {
      conceptCounts[m.concept_tag] = (conceptCounts[m.concept_tag] || 0) + 1;
    });
    
    const topConcepts = Object.entries(conceptCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([concept]) => concept);

    if (topConcepts.length === 0) {
      return NextResponse.json({
        hasWeakSpots: false,
        concepts: [],
        recommendation: {
          tense_ids: ['present_simple', 'past_simple', 'future_simple'],
          difficulty: 3,
          length: 15,
          locale: 'en'
        }
      });
    }

    // Map concept tags to tense IDs (simplified mapping)
    const conceptToTenseMap: Record<string, string> = {
      'present_simple': 'present_simple',
      'present_continuous': 'present_continuous',
      'present_perfect': 'present_perfect',
      'present_perfect_continuous': 'present_perfect_continuous',
      'past_simple': 'past_simple',
      'past_continuous': 'past_continuous',
      'past_perfect': 'past_perfect',
      'past_perfect_continuous': 'past_perfect_continuous',
      'future_simple': 'future_simple',
      'future_continuous': 'future_continuous',
      'future_perfect': 'future_perfect',
      'future_perfect_continuous': 'future_perfect_continuous',
      'tense_contrast': 'present_simple',
      'perfect_tenses': 'present_perfect',
      'continuous_forms': 'present_continuous',
      'conditional': 'future_simple',
      'time_markers': 'present_perfect',
      'irregular_verbs': 'past_simple',
    };

    const relevantTenses = topConcepts
      .map(concept => conceptToTenseMap[concept])
      .filter(Boolean)
      .slice(0, 3); // Limit to 3 tenses

    if (relevantTenses.length === 0) {
      relevantTenses.push('present_simple', 'past_simple', 'future_simple');
    }

    // Get user locale preference
    const { data: profile } = await supabase
      .from('profiles')
      .select('locale')
      .eq('id', userId)
      .single();
    
    const locale = (profile as any)?.locale || 'en';

    return NextResponse.json({
      hasWeakSpots: topConcepts.length > 0,
      concepts: topConcepts,
      recommendation: {
        tense_ids: relevantTenses,
        difficulty: 3,
        length: 15,
        locale
      }
    });

  } catch (error) {
    console.error('Review recommendation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate review recommendations' },
      { status: 500 }
    );
  }
}
