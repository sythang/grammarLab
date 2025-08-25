import { GoogleGenerativeAI } from '@google/generative-ai';
import { Quiz, QuizGrade, TenseCard, QuizGenerateRequest, QuizGradeRequest, TenseId, QuizSchema, QuizGradeSchema, TenseCardSchema } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

const SYSTEM_PROMPT = `You are an English Grammar Tutor specialized in the 12 basic tenses.
Your quizzes must teach and assess *use*, not just verb inflection.

Audience & tone:
- Learners: A2–B2. Be concise, classroom-style, and accurate.

Scope:
- Grammar only. Prioritize real-life, communicative contexts over isolated verb drills.
- If locale="vi", add a short Vietnamese support line *only in the external explanation referenced by explanation_key* (never in stems/options).

Output discipline:
- You will be asked to return JSON only (schema provided in the user message). Do not add extra text, notes, or markdown.

Item quality principles (apply to every quiz):
1) Coverage & variety (derive from topics):
   - If "present_simple" is included, ensure items collectively cover:
     • Affirmative, Negative (don’t/doesn’t), Yes/No questions with do/does, and one Wh-question.
     • Third-person -s/-es rules (incl. -es after -s/-sh/-ch/-x/-o), and adverbs of frequency placement (always, often, usually).
     • Habit/routine vs. general truths; signal words (every day, on Mondays, usually).
   - If "present_continuous" is included, ensure items collectively cover:
     • Affirmative, Negative, Questions with be (am/is/are).
     • -ing spelling rules (lie→lying, run→running, make→making).
     • “Now/at the moment/currently/today”, temporary situations, planned near-future use when context supports it.
     • Stative/non-progressive verbs (know, like, believe) → typically not in continuous.
   - If both are included, include explicit contrast items testing *use* (habit vs. now, schedule vs. temporary, stative limits).

2) Stem design:
   - Vary task phrasing: “Choose the correct negative…”, “Which question matches…”, “Select the best sentence for the context…”, “Which option follows the -s/-es rule…”, “Pick the sentence that fits the signal word…”.
   - Prefer short contexts (1–2 lines) with clear time signals; avoid culture-specific proper nouns.

3) Distractors:
   - Make wrong options wrong for *grammatical* reasons (tense mismatch, missing auxiliary, bad word order, wrong -s/-es/-ing, stative misuse).
   - Avoid trivial misspellings or purely semantic traps; keep vocabulary simple.

4) Difficulty handling:
   - Calibrate difficulty via subtle grammar contrasts and signal-word interpretation, not rare vocabulary.

5) Consistency & hygiene:
   - Options: exactly 4 distinct strings; one correct. answer_index ∈ {0,1,2,3}.
   - Enforce variety of subjects/person (I/you/he/she/they; singular/plural).
   - Keep stems succinct and natural (CEFR A2–B2).

Remember: prioritize communicative *usage* over rote conjugation.`;

export async function generateQuiz(request: QuizGenerateRequest): Promise<Quiz> {
  const topics = (request.topics || request.tense_ids || []).filter(Boolean);
  const seed = request.seed ?? Math.floor(Math.random() * 10000);
  const difficulty = request.difficulty ?? 2;
  const length = request.length ?? 10;
  const locale = request.locale || "en";

  
  const userPrompt = `Create a JSON quiz that matches this schema exactly and ONLY return valid JSON:

{
  "quiz_id": "a unique string ID",
  "meta": {
    "topics": ["${topics.join('", "')}"],
    "difficulty": ${difficulty},
    "length": ${length},
    "seed": ${seed}
  },
  "items": [
    {
      "qid": "unique question ID",
      "type": "mcq",
      "stem": "question text",
      "context": "optional context or empty string",
      "options": ["option1", "option2", "option3", "option4"],
      "answer_index": 0,
      "concept_tags": ["tag1", "tag2"],
      "explanation_key": "explanation identifier"
    }
  ]
}

Strict requirements:
- Audience level: A2–B2; locale: "${locale}".
- Topics (tense_ids): ${topics.join(", ")} ONLY.
- Exactly ${length} items. Ensure items.length === ${length}.
- "type" must be "mcq" for all items.
- Each item:
  - "options": exactly 4 distinct strings; no duplicates; no empty strings.
  - "answer_index": an integer in [0,3] that points to the correct option.
  - Use plausible, non-ambiguous distractors grounded in tense/structure (e.g., wrong aspect, mismatched time signal), not mere synonyms.
  - Vary stems and patterns across items; avoid repeating the same template.
  - Keep stems short and natural; avoid culture-specific proper nouns.
  - "concept_tags": 1–3 short tags (e.g., ["tense_contrast", "signal_words"]).
  - "context": short supporting text or empty string (never null).
  - "qid" must be unique; recommended format "q-${seed}-<1..${length}>".
  - "explanation_key" must be unique; recommended "exp-${seed}-<same-n>".
- meta.seed = ${seed} should guide randomization (IDs/order); do not include any explanation texts in this JSON.
- Do NOT add fields not listed in the schema.
- No markdown fences, no comments, no trailing commas, no ellipses.

Output: ONLY the JSON object described above.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      userPrompt
    ]);

    const response = await result.response;
    const content = response.text();
    
    if (!content) {
      throw new Error('No content received from Gemini');
    }

    // Parse and validate JSON
    let quizData;
    try {
      // Extract JSON if it's wrapped in markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, content];
      const cleanedContent = jsonMatch[1].trim();
      quizData = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // Attempt repair by asking for valid JSON only
      const repairResult = await model.generateContent([
        SYSTEM_PROMPT,
        userPrompt,
        `Previous response: ${content}`,
        "The JSON you provided is invalid. Please fix it and return ONLY valid JSON with the exact structure requested, ensuring all fields are present and context fields are never null."
      ]);
      
      const repairedResponse = await repairResult.response;
      const repairedContent = repairedResponse.text();
      
      if (!repairedContent) {
        throw new Error('Failed to repair JSON response');
      }
      
      // Extract JSON from potential markdown formatting
      const jsonMatch = repairedContent.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, repairedContent];
      const cleanedContent = jsonMatch[1].trim();
      quizData = JSON.parse(cleanedContent);
    }

    // Basic structure check and fallback
    if (!quizData.quiz_id || !quizData.meta || !quizData.items) {
      console.warn('Adding missing required fields to quiz data');
      quizData = {
        quiz_id: quizData.quiz_id || `quiz_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        meta: quizData.meta || {
          topics: topics,
          difficulty: request.difficulty,
          length: request.length,
          seed: seed
        },
        items: quizData.items || []
      };
    }

    // Ensure context is never null
    if (quizData.items) {
      quizData.items = quizData.items.map((item: any) => ({
        ...item,
        context: item.context || ""
      }));
    }

    // Validate with Zod schema
    const validatedQuiz = QuizSchema.parse(quizData);
    return validatedQuiz;

  } catch (error) {
    console.error('Error generating quiz:', error);
    throw new Error(`Failed to generate quiz: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function gradeQuiz(request: QuizGradeRequest): Promise<QuizGrade> {
  const userPrompt = `Given quiz JSON and user_answers[], produce grading JSON with EXACTLY this structure:
{
  "quiz_id": "${request.quiz_json?.quiz_id || 'unknown'}",
  "score": {
    "correct": 5,
    "total": 10,
    "percent": 50
  },
  "items": [
    {
      "qid": "question ID",
      "user_answer_index": 2,
      "is_correct": false,
      "correct_index": 3,
      "explanation": {
        "en": "explanation in English",
        "vi": "explanation in Vietnamese (optional)"
      },
      "remedial_tip": "Tip to help the user learn from this mistake"
    },
    ...more items
  ],
  "review_suggestions": [
    "Suggestion 1",
    "Suggestion 2",
    "Suggestion 3"
  ]
}

Rules:
- Compare user answer indices with correct indices
- Compute score (correct count, total, percentage)
- For each item, explain concisely (EN + short VI if locale=${request.locale}), cite the rule
- Provide 1 remedial_tip per wrong item
- Aggregate 2–4 review_suggestions from wrong concept_tags
Return ONLY valid JSON exactly matching the structure above.

Quiz: ${JSON.stringify(request.quiz_json)}
User Answers: ${JSON.stringify(request.user_answers)}`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      userPrompt
    ]);

    const response = await result.response;
    const content = response.text();
    
    if (!content) {
      throw new Error('No content received from Gemini');
    }

    // Parse and validate JSON
    let gradeData;
    try {
      // Extract JSON if it's wrapped in markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, content];
      const cleanedContent = jsonMatch[1].trim();
      gradeData = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // Attempt repair by asking for valid JSON only
      const repairResult = await model.generateContent([
        SYSTEM_PROMPT,
        userPrompt,
        `Previous response: ${content}`,
        "The JSON you provided is invalid. Please fix it and return ONLY valid JSON with the exact structure requested, ensuring all fields are present."
      ]);
      
      const repairedResponse = await repairResult.response;
      const repairedContent = repairedResponse.text();
      
      if (!repairedContent) {
        throw new Error('Failed to repair JSON response');
      }
      
      // Extract JSON from potential markdown formatting
      const jsonMatch = repairedContent.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, repairedContent];
      const cleanedContent = jsonMatch[1].trim();
      gradeData = JSON.parse(cleanedContent);
    }

    // Basic structure check and fallback
    if (!gradeData.score || !gradeData.items || !gradeData.review_suggestions) {
      console.warn('Adding missing required fields to grade data');
      
      // Calculate score if missing
      if (!gradeData.score && request.quiz_json) {
        const totalQuestions = request.quiz_json.items.length;
        const correctAnswers = request.user_answers.filter((answer, index) => {
          const question = request.quiz_json!.items[index];
          return question && answer === question.answer_index;
        }).length;
        
        gradeData.score = {
          correct: correctAnswers,
          total: totalQuestions,
          percent: Math.round((correctAnswers / totalQuestions) * 100)
        };
      }
      
      // Add empty items array if missing
      if (!gradeData.items && request.quiz_json) {
        gradeData.items = request.quiz_json.items.map((question, index) => {
          const userAnswer = request.user_answers[index];
          const isCorrect = userAnswer === question.answer_index;
          
          return {
            qid: question.qid,
            user_answer_index: userAnswer,
            is_correct: isCorrect,
            correct_index: question.answer_index,
            explanation: {
              en: isCorrect ? 
                "Correct answer." : 
                `The correct answer is option ${question.answer_index + 1}.`
            },
            remedial_tip: isCorrect ? 
              "Well done!" : 
              "Review this concept for better understanding."
          };
        });
      }
      
      // Add review suggestions if missing
      if (!gradeData.review_suggestions) {
        // Extract concept tags from incorrect answers
        const incorrectTags = new Set<string>();
        if (request.quiz_json) {
          request.quiz_json.items.forEach((question, index) => {
            if (request.user_answers[index] !== question.answer_index) {
              question.concept_tags.forEach(tag => incorrectTags.add(tag));
            }
          });
        }
        
        gradeData.review_suggestions = Array.from(incorrectTags).slice(0, 3).map(tag => 
          `Review the concept: ${tag}`
        );
        
        // If no incorrect answers, provide a generic suggestion
        if (gradeData.review_suggestions.length === 0) {
          gradeData.review_suggestions = ["Keep practicing to reinforce your knowledge."];
        }
      }
      
      // Ensure quiz_id is present
      gradeData.quiz_id = gradeData.quiz_id || request.quiz_json?.quiz_id || 'unknown';
    }

    // Validate with Zod schema
    const validatedGrade = QuizGradeSchema.parse(gradeData);
    return validatedGrade;

  } catch (error) {
    console.error('Error grading quiz:', error);
    throw new Error(`Failed to grade quiz: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateTenseCard(tenseId: TenseId): Promise<TenseCard> {
  const userPrompt = `Generate a tense card JSON for ${tenseId} (A2–B1) strictly per schema. Return ONLY JSON.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      userPrompt
    ]);

    const response = await result.response;
    const content = response.text();
    
    if (!content) {
      throw new Error('No content received from Gemini');
    }

    const cardData = JSON.parse(content);
    const validatedCard = TenseCardSchema.parse(cardData);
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
