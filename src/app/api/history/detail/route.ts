import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { ResultDetailResponseSchema } from '@/types/history';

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

    // Get result ID from query params
    const searchParams = request.nextUrl.searchParams;
    const resultId = searchParams.get('result_id');
    
    if (!resultId) {
      return NextResponse.json(
        { error: 'Result ID is required' },
        { status: 400 }
      );
    }

    // Fetch the result and related quiz session
    const { data: result, error: resultError } = await supabase
      .from('results')
      .select(`
        id,
        quiz_session_id,
        created_at,
        correct_answers,
        total_questions,
        percent,
        breakdown_json
      `)
      .eq('id', resultId)
      .eq('user_id', session.user.id)
      .single();

    if (resultError || !result) {
      console.error('Error fetching result:', resultError);
      return NextResponse.json(
        { error: 'Failed to fetch result' },
        { status: 404 }
      );
    }

    // Fetch the quiz data
    const { data: quizSession, error: quizError } = await supabase
      .from('quiz_sessions')
      .select('quiz_json')
      .eq('id', (result as any).quiz_session_id)
      .eq('user_id', session.user.id)
      .single();

    if (quizError) {
      console.error('Error fetching quiz session:', quizError);
      return NextResponse.json(
        { error: 'Failed to fetch quiz data' },
        { status: 500 }
      );
    }

    // Format the response
    const resultData = result as any;
    const quizJson = (quizSession as any)?.quiz_json;
    
    if (!quizJson) {
      return NextResponse.json(
        { error: 'Quiz data not found' },
        { status: 404 }
      );
    }
    
    const detailResponse = {
      result: {
        result_id: resultData.id,
        quiz_session_id: resultData.quiz_session_id,
        created_at: resultData.created_at,
        percent: resultData.percent,
        correct: resultData.correct_answers,
        total: resultData.total_questions,
        breakdown_json: resultData.breakdown_json,
        quiz_json: quizJson
      }
    };

    // Validate response
    const validatedResponse = ResultDetailResponseSchema.parse(detailResponse);
    return NextResponse.json(validatedResponse);

  } catch (error) {
    console.error('Error fetching result detail:', error);
    return NextResponse.json(
      { error: 'Failed to fetch result detail' },
      { status: 500 }
    );
  }
}
