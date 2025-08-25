import { NextRequest, NextResponse } from 'next/server';
import { TenseIdSchema } from '@/types';
import { generateTenseCard } from '@/lib/ai';
import { createClient } from '@/lib/supabase-server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Validate tense ID
    const tenseId = TenseIdSchema.parse(params.id);
    
    // Connect to Supabase
    const supabase = createClient();

    // Try to get cached tense card from database
    const { data: tenseRecord, error } = await supabase
      .from('tenses')
      .select('json_content')
      .eq('id', tenseId)
      .single();

    // If not found or empty, generate using OpenAI
    if (error || !tenseRecord || !(tenseRecord as any).json_content) {
      const generatedCard = await generateTenseCard(tenseId);
      
      // Save to database for caching
      const { data: savedRecord, error: saveError } = await (supabase as any)
        .from('tenses')
        .upsert([{
          id: tenseId,
          json_content: generatedCard
        }])
        .select()
        .single();
      
      if (saveError) {
        console.error('Error saving tense card:', saveError);
        return NextResponse.json(generatedCard);
      }
      
      return NextResponse.json(savedRecord.json_content);
    }

    return NextResponse.json((tenseRecord as any).json_content);

  } catch (error) {
    console.error('Tense card error:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid tense ID' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to load tense card' },
      { status: 500 }
    );
  }
}
