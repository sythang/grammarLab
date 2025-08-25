import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { z } from 'zod';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Supabase client (using service role key for admin privileges)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

// TenseCard Zod schema for validation
const TenseCardSchema = z.object({
  tense_id: z.string(),
  name: z.string(),
  forms: z.object({
    affirmative: z.string(),
    negative: z.string(),
    question: z.string()
  }),
  usage_rules: z.array(z.string()),
  time_markers: z.array(z.string()),
  pitfalls: z.array(z.string()),
  minimal_pairs: z.array(z.string()),
  examples: z.object({
    good: z.array(z.string()),
    contrast: z.array(z.string())
  })
});

// List of all 12 tense IDs
const TENSE_IDS = [
  "present_simple",
  "present_continuous",
  "present_perfect",
  "present_perfect_continuous",
  "past_simple",
  "past_continuous",
  "past_perfect",
  "past_perfect_continuous",
  "future_simple",
  "future_continuous",
  "future_perfect",
  "future_perfect_continuous"
];

// System prompt for OpenAI
const SYSTEM_PROMPT = "You are an English Grammar Tutor specialized in the 12 basic tenses. Your task is to create clear, accurate, and comprehensive tense cards for English learners at A2-B1 levels. Include natural examples, clear explanations of forms and usages, common time markers, potential pitfalls, and contrasting examples with minimal pairs.";

// Helper function to sleep (for rate limiting)
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Function to generate a tense card using OpenAI
async function generateTenseCard(tenseId: string, retryCount = 0): Promise<any> {
  try {
    console.log(`Generating tense card for: ${tenseId}`);
    
    const userPrompt = `Generate a tense card JSON (A2–B1) for ${tenseId} strictly per schema:
{tense_id,name,forms:{affirmative,negative,question},usage_rules[],time_markers[],pitfalls[],minimal_pairs[],examples:{good[],contrast[]}}. 
Return ONLY valid JSON without any markdown formatting, code blocks, or explanation.`;
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    // Parse JSON
    try {
      // Extract JSON if wrapped in markdown code blocks
      let jsonContent = content;
      
      // Check if response is wrapped in markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch && jsonMatch[1]) {
        jsonContent = jsonMatch[1].trim();
      }
      
      const cardData = JSON.parse(jsonContent);
      
      // Validate with Zod schema
      const validationResult = TenseCardSchema.safeParse(cardData);
      
      if (!validationResult.success) {
        console.warn(`Validation error for ${tenseId}:`, validationResult.error);
        
        // Try repair if this is the first attempt
        if (retryCount === 0) {
          console.log(`Attempting to repair JSON for ${tenseId}...`);
          
          // Ask OpenAI to fix the JSON
          
          const repairCompletion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: userPrompt },
              { role: "assistant", content: content },
              { role: "user", content: "The JSON you provided has validation errors. Please fix it and ensure it follows the schema exactly. Return ONLY valid JSON." }
            ],
            temperature: 0.1,
          });          const repairedContent = repairCompletion.choices[0]?.message?.content;
          if (!repairedContent) {
            throw new Error('No repaired content received from OpenAI');
          }
          
          // Parse and validate the repaired JSON
          let repairedJsonContent = repairedContent;
          
          // Check if response is wrapped in markdown code blocks
          const jsonMatch = repairedContent.match(/```(?:json)?\s*([\s\S]*?)```/);
          if (jsonMatch && jsonMatch[1]) {
            repairedJsonContent = jsonMatch[1].trim();
          }
          
          const repairedData = JSON.parse(repairedJsonContent);
          const repairedValidation = TenseCardSchema.parse(repairedData);
          return repairedValidation;
        }
        
        throw new Error(`JSON validation failed after repair attempt: ${validationResult.error.message}`);
      }
      
      return validationResult.data;
    } catch (parseError) {
      if (retryCount === 0) {
        // Try again with a more explicit instruction
        return generateTenseCard(tenseId, 1);
      }
      throw parseError;
    }
  } catch (error) {
    if (retryCount < 3) {
      const backoffTime = Math.pow(2, retryCount) * 1000;
      console.log(`Error generating tense card. Retrying in ${backoffTime}ms...`);
      await sleep(backoffTime);
      return generateTenseCard(tenseId, retryCount + 1);
    }
    throw error;
  }
}

// Main function to seed tenses
async function seedTenses() {
  console.log('Starting tense seeding process...');
  
  // Check Supabase connection
  try {
    const { count } = await supabase.from('tenses').select('*', { count: 'exact', head: true });
    console.log(`Connected to Supabase. Found ${count} existing tense records.`);
  } catch (error) {
    console.error('Error connecting to Supabase:', error);
    process.exit(1);
  }
  
  // Stats tracking
  let inserted = 0;
  let updated = 0;
  let errors = 0;
  
  // Process each tense ID
  for (const tenseId of TENSE_IDS) {
    try {
      // Check if tense already exists
      const { data: existingTense, error: fetchError } = await supabase
        .from('tenses')
        .select('id, json_content')
        .eq('id', tenseId)
        .single();
      
      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error(`Error checking for existing tense ${tenseId}:`, fetchError);
        errors++;
        continue;
      }
      
      // Skip if tense exists and has content
      if (existingTense && existingTense.json_content && 
          Object.keys(existingTense.json_content).length > 0) {
        console.log(`Tense ${tenseId} already exists with content. Skipping.`);
        continue;
      }
      
      // Generate tense card
      const tenseCard = await generateTenseCard(tenseId);
      
      // Upsert to database
      const { error: upsertError } = await supabase
        .from('tenses')
        .upsert({
          id: tenseId,
          json_content: tenseCard
        });
      
      if (upsertError) {
        console.error(`Error upserting tense ${tenseId}:`, upsertError);
        errors++;
        continue;
      }
      
      if (existingTense) {
        console.log(`Updated tense: ${tenseId}`);
        updated++;
      } else {
        console.log(`Inserted tense: ${tenseId}`);
        inserted++;
      }
      
      // Rate limiting to avoid OpenAI rate limits
      await sleep(1000);
      
    } catch (error) {
      console.error(`Error processing tense ${tenseId}:`, error);
      errors++;
    }
  }
  
  // Print summary
  console.log('\nSeeding complete!');
  console.log(`Inserted: ${inserted}`);
  console.log(`Updated: ${updated}`);
  console.log(`Errors: ${errors}`);
}

// Run the seeder
seedTenses()
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
