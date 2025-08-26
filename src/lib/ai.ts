import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { Quiz, QuizGrade, TenseCard, QuizGenerateRequest, QuizGradeRequest, TenseId, QuizSchema, QuizGradeSchema, TenseCardSchema } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are an English Grammar Tutor specialized in the 12 basic tenses.
Be concise, structured, and accurate. Produce natural examples (A2–B2).
Focus on grammar only, especially contrasts between near-confusable tenses.
Generate high-quality MCQs with clear right/wrong rationales (referenced externally).
When locale="vi", include a short Vietnamese support line *only* in the external explanation referenced by explanation_key (do NOT put Vietnamese in stems/options).
Return JSON only. No markdown, no comments, no extra text.`;

export async function generateQuiz(request: QuizGenerateRequest): Promise<Quiz> {
  const topics = (request.topics || request.tense_ids || []).filter(Boolean);
  const seed = request.seed ?? Math.floor(Math.random() * 10000);
  const difficulty = request.difficulty ?? 2;
  const length = request.length ?? 10;
  const locale = request.locale || "en";

  
  const userPrompt = `Create a quiz for English grammar tenses with these requirements:

- Audience level: A2–B2; locale: Vietnamese.
- Topics (tense_ids): ${topics.join(", ")} ONLY.
- Difficulty level: ${difficulty} (1=easy, 2=medium, 3=hard).
- Exactly ${length} questions.
- Each question should be multiple choice with 4 options.
- Use plausible, non-ambiguous distractors grounded in tense/structure (e.g., wrong aspect, mismatched time signal), not mere synonyms.
- Vary question patterns; avoid repeating the same template.
- Keep questions short and natural; avoid culture-specific proper nouns.
- Include 1–3 concept tags per question (e.g., ["tense_contrast", "signal_words"]).
- Use seed ${seed} for consistent randomization.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      response_format: zodResponseFormat(QuizSchema, "quiz_generation"),
    });
    console.log("user_prompt", userPrompt)
    const quizData = completion.choices[0]?.message?.content;
    if (!quizData) {
      throw new Error('No content received from OpenAI');
    }

    // With structured outputs, the response should already be valid JSON
    const parsedQuiz = JSON.parse(quizData);
    
    // Validate with Zod schema (should always pass with structured outputs)
    const validatedQuiz = QuizSchema.parse(parsedQuiz);
    return validatedQuiz;

  } catch (error) {
    console.error('Error generating quiz:', error);
    throw new Error(`Failed to generate quiz: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function gradeQuiz(request: QuizGradeRequest): Promise<QuizGrade> {
  const userPrompt = `Grade this quiz based on the user's answers. For each question, compare the user's answer with the correct answer and provide explanations and remedial tips.

Quiz: ${JSON.stringify(request.quiz_json)}
User Answers: ${JSON.stringify(request.user_answers)}
Locale: ${request.locale || 'en'}

Instructions:
- Calculate score (correct count, total, percentage)
- For each item, provide explanation in English${request.locale === 'vi' ? ' and short Vietnamese' : ''}
- Give remedial tips for incorrect answers
- Suggest 2-4 review topics based on wrong concept tags`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      response_format: zodResponseFormat(QuizGradeSchema, "quiz_grading"),
    });

    const gradeData = completion.choices[0]?.message?.content;
    if (!gradeData) {
      throw new Error('No content received from OpenAI');
    }

    // With structured outputs, the response should already be valid JSON
    const parsedGrade = JSON.parse(gradeData);
    
    // Validate with Zod schema (should always pass with structured outputs)
    const validatedGrade = QuizGradeSchema.parse(parsedGrade);
    return validatedGrade;

  } catch (error) {
    console.error('Error grading quiz:', error);
    throw new Error(`Failed to grade quiz: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateTenseCard(tenseId: TenseId): Promise<TenseCard> {
  const userPrompt = `Generate a comprehensive tense card for ${tenseId} suitable for A2–B1 English learners. Include clear explanations, examples, and usage patterns.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      response_format: zodResponseFormat(TenseCardSchema, "tense_card_generation"),
    });

    const cardData = completion.choices[0]?.message?.content;
    if (!cardData) {
      throw new Error('No content received from OpenAI');
    }

    // With structured outputs, the response should already be valid JSON
    const parsedCard = JSON.parse(cardData);
    
    // Validate with Zod schema (should always pass with structured outputs)
    const validatedCard = TenseCardSchema.parse(parsedCard);
    return validatedCard;

  } catch (error) {
    console.error('Error generating tense card:', error);
    throw new Error(`Failed to generate tense card: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Rate limiting utility
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private windowMs: number;
  private maxRequests: number;

  constructor(windowMs: number = 60000, maxRequests: number = 10) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  isAllowed(key: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(key) || [];
    
    // Remove old requests outside the window
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(key, validRequests);
    return true;
  }
}

export const rateLimiter = new RateLimiter(60000, 10); // 10 requests per minute
