import { TenseCard } from '@/components/TenseCard';
import { TenseId } from '@/types';

// Mock tense cards for demonstration
const MOCK_TENSE_CARDS = [
  {
    tense_id: 'present_simple' as TenseId,
    name: 'Present Simple',
    forms: {
      affirmative: 'S + V(s/es)',
      negative: 'S + do/does not + V',
      question: 'Do/Does + S + V?'
    },
    usage_rules: ['Habits and routines', 'General truths', 'Permanent situations'],
    time_markers: ['always', 'usually', 'often', 'sometimes', 'never', 'every day'],
    pitfalls: ['Forgetting -s/es with he/she/it', 'Using continuous for habits'],
    minimal_pairs: ['Present Simple vs Present Continuous'],
    examples: {
      good: ['She works from home.', 'Water boils at 100°C.', 'I drink coffee every morning.'],
      contrast: ['I am working now. (Present Continuous)']
    }
  },
  {
    tense_id: 'present_continuous' as TenseId,
    name: 'Present Continuous',
    forms: {
      affirmative: 'S + am/is/are + V-ing',
      negative: 'S + am/is/are not + V-ing',
      question: 'Am/Is/Are + S + V-ing?'
    },
    usage_rules: ['Actions happening now', 'Temporary situations', 'Future arrangements'],
    time_markers: ['now', 'at the moment', 'currently', 'today', 'this week'],
    pitfalls: ['Using with stative verbs', 'Spelling -ing forms incorrectly'],
    minimal_pairs: ['Present Continuous vs Present Simple'],
    examples: {
      good: ['I am studying English now.', 'She is working late today.', 'We are meeting tomorrow.'],
      contrast: ['I study English. (Present Simple)']
    }
  },
  {
    tense_id: 'present_perfect' as TenseId,
    name: 'Present Perfect',
    forms: {
      affirmative: 'S + have/has + V3',
      negative: 'S + have/has not + V3',
      question: 'Have/Has + S + V3?'
    },
    usage_rules: ['Completed actions with present relevance', 'Life experiences', 'Unfinished time periods'],
    time_markers: ['already', 'just', 'yet', 'ever', 'never', 'since', 'for'],
    pitfalls: ['Using with specific past time', 'Confusing with past simple'],
    minimal_pairs: ['Present Perfect vs Past Simple'],
    examples: {
      good: ['I have finished my homework.', 'She has lived here for 5 years.', 'Have you ever been to Japan?'],
      contrast: ['I finished my homework yesterday. (Past Simple)']
    }
  },
  // Add more mock cards as needed...
];

export default function LearnPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          All 12 Tenses
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Master English grammar with comprehensive lessons for each tense. 
          Click on any tense to learn its forms, usage, and practice examples.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {TENSE_IDS.map((tenseId) => {
          const mockCard = MOCK_TENSE_CARDS.find(card => card.tense_id === tenseId) || {
            tense_id: tenseId,
            name: getTenseName(tenseId),
            forms: {
              affirmative: 'S + V',
              negative: 'S + not + V',
              question: 'V + S?'
            },
            usage_rules: ['General usage'],
            time_markers: ['time markers'],
            pitfalls: ['common mistakes'],
            minimal_pairs: ['compare with other tenses'],
            examples: {
              good: ['Example sentence'],
              contrast: ['Contrast example']
            }
          };

          return (
            <TenseCard key={tenseId} tenseCard={mockCard} />
          );
        })}
      </div>
    </div>
  );
}

const TENSE_IDS: TenseId[] = [
  'present_simple',
  'present_continuous',
  'present_perfect',
  'present_perfect_continuous',
  'past_simple',
  'past_continuous',
  'past_perfect',
  'past_perfect_continuous',
  'future_simple',
  'future_continuous',
  'future_perfect',
  'future_perfect_continuous',
];

function getTenseName(tenseId: TenseId): string {
  const names: Record<TenseId, string> = {
    present_simple: 'Present Simple',
    present_continuous: 'Present Continuous',
    present_perfect: 'Present Perfect',
    present_perfect_continuous: 'Present Perfect Continuous',
    past_simple: 'Past Simple',
    past_continuous: 'Past Continuous',
    past_perfect: 'Past Perfect',
    past_perfect_continuous: 'Past Perfect Continuous',
    future_simple: 'Future Simple',
    future_continuous: 'Future Continuous',
    future_perfect: 'Future Perfect',
    future_perfect_continuous: 'Future Perfect Continuous',
  };
  return names[tenseId];
}
