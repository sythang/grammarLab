import { NextRequest, NextResponse } from 'next/server';
import { QuizGenerateRequestSchema } from '@/types';
import { generateQuiz, rateLimiter } from '@/lib/ai';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    // Check rate limiting
    const ip = request.ip || 'unknown';
    const isAllowed = rateLimiter.isAllowed(ip); // 5 requests per minute per IP
    
    if (!isAllowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    // Get user session
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    
    if (authError || !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request
    const body = await request.json();
    const validatedRequest = QuizGenerateRequestSchema.parse(body);

    // Generate quiz using OpenAI
    const quiz = await generateQuiz(validatedRequest);

    let quiz_session_id = null;
    
    if (session?.user?.id) {
      // Save quiz session to database
      const { data: sessionData, error } = await (supabase as any)
        .from('quiz_sessions')
        .insert([{
          user_id: session.user.id,
          quiz_json: quiz
        }])
        .select()
        .single();
        
      if (error) {
        console.error('Error saving quiz session:', error);
      } else {
        quiz_session_id = (sessionData as any).id;
      }
    }

    return NextResponse.json({
      ...quiz,
      quiz_session_id
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}
