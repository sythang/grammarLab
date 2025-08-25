import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { WeakSpotsResponseSchema } from '@/types/weak-spots';
import { TenseId } from '@/types';

// Map of concept tags to recommended tense_ids
const CONCEPT_TO_TENSE_MAP: Record<string, TenseId[]> = {
  'subject_verb_agreement': ['present_simple'],
  'time_markers': ['present_simple', 'present_continuous', 'present_perfect'],
  'irregular_verbs': ['past_simple', 'past_perfect'],
  'conditional_forms': ['future_simple', 'future_perfect'],
  'perfect_vs_simple': ['present_perfect', 'past_simple'],
  'continuous_usage': ['present_continuous', 'past_continuous'],
  'future_forms': ['future_simple', 'future_continuous', 'future_perfect'],
  'passive_voice': ['present_simple', 'past_simple'],
  'reported_speech': ['past_simple', 'past_perfect'],
  'modal_verbs': ['present_simple', 'future_simple'],
  // Add more mappings as needed
};

// Default fallback function to get recommended tense ids
function getRecommendedTenseIds(conceptTags: string[]): TenseId[] {
  const recommendedTenses = new Set<TenseId>();
  
  for (const tag of conceptTags) {
    // Try to find direct match
    if (tag in CONCEPT_TO_TENSE_MAP) {
      CONCEPT_TO_TENSE_MAP[tag].forEach(tense => recommendedTenses.add(tense));
      continue;
    }
    
    // Try partial matches
    for (const [concept, tenses] of Object.entries(CONCEPT_TO_TENSE_MAP)) {
      if (tag.includes(concept) || concept.includes(tag)) {
        tenses.forEach(tense => recommendedTenses.add(tense));
      }
    }
  }
  
  // If still no matches, return a default set
  if (recommendedTenses.size === 0) {
    return ['present_simple', 'past_simple', 'future_simple'];
  }
  
  return Array.from(recommendedTenses).slice(0, 5); // Limit to 5 tenses
}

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
    const minAttempts = 3;

    // Get mistake events grouped by concept_tag
    const { data: mistakeData, error: mistakeError } = await supabase
      .from('mistake_events')
      .select('concept_tag, created_at')
      .eq('user_id', userId);

    if (mistakeError) {
      console.error('Error fetching mistake events:', mistakeError);
      return NextResponse.json(
        { error: 'Failed to fetch weak spots' },
        { status: 500 }
      );
    }

    // Get all user results to calculate attempts per concept
    const { data: allResults, error: resultsError } = await supabase
      .from('results')
      .select('id, created_at')
      .eq('user_id', userId);

    if (resultsError) {
      console.error('Error fetching results:', resultsError);
      return NextResponse.json(
        { error: 'Failed to fetch results for weak spots analysis' },
        { status: 500 }
      );
    }

    // Process weak spots data
    const conceptMap = new Map<string, { mistakes: number, attempts: Set<string> }>();
    
    // Count mistakes per concept
    mistakeData?.forEach((mistake: any) => {
      if (!conceptMap.has(mistake.concept_tag)) {
        conceptMap.set(mistake.concept_tag, { mistakes: 0, attempts: new Set() });
      }
      conceptMap.get(mistake.concept_tag)!.mistakes += 1;
    });

    // Estimate attempts per concept by correlating with quiz results
    // This is a simplified approach - in a real scenario you might want to store 
    // concept_tags directly in results or have a more sophisticated mapping
    allResults?.forEach((result: any) => {
      // For each concept that has mistakes, assume it was tested in this quiz
      conceptMap.forEach((data, conceptTag) => {
        data.attempts.add(result.id);
      });
    });

    // Build weak spots response
    const concepts = Array.from(conceptMap.entries())
      .map(([conceptTag, data]) => {
        const attempts = data.attempts.size;
        const wrong = data.mistakes;
        const wrongRate = attempts > 0 ? wrong / attempts : 0;
        const score = wrong * wrongRate; // Simple scoring formula
        
        return {
          concept_tag: conceptTag,
          attempts,
          wrong,
          wrong_rate: Math.round(wrongRate * 10000) / 10000, // 4 decimal places
          score: Math.round(score * 10000) / 10000 // 4 decimal places
        };
      })
      .filter(concept => concept.attempts >= minAttempts && concept.wrong > 0)
      .sort((a, b) => b.score - a.score);

    // Extract concept tags and recommend topics
    const conceptTags = concepts.map(concept => concept.concept_tag);
    const recommendedTopics = getRecommendedTenseIds(conceptTags);

    const response = {
      concepts,
      recommend_topics: recommendedTopics
    };

    // Validate response
    const validatedResponse = WeakSpotsResponseSchema.parse(response);
    return NextResponse.json(validatedResponse);

  } catch (error) {
    console.error('Error fetching weak spots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch weak spots' },
      { status: 500 }
    );
  }
}
