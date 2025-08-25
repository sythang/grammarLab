'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { TenseCard } from '@/components/TenseCard';
import { TenseCard as TenseCardType, TenseId, TenseIdSchema } from '@/types';
import { useTranslation } from '@/lib/i18n';
import { useLocale } from '@/components/LocaleProvider';

export default function TensePage() {
  const params = useParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [tenseCard, setTenseCard] = useState<TenseCardType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTenseCard() {
      try {
        setLoading(true);
        setError(null);

        // Validate tense ID
        const tenseId = TenseIdSchema.parse(params.id);

        // Fetch tense card from API
        const response = await fetch(`/api/learn/tenses/${tenseId}`);
        
        if (!response.ok) {
          throw new Error('Failed to load tense card');
        }

        const cardData = await response.json();
        setTenseCard(cardData);
      } catch (err) {
        console.error('Error loading tense card:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        
        // Fallback to mock data for development
        const mockCard = getMockTenseCard(params.id as TenseId);
        if (mockCard) {
          setTenseCard(mockCard);
          setError(null);
        }
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadTenseCard();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="text-center">
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mx-auto"></div>
          </div>
          <div className="card">
            <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
            <div className="grid md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-4 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !tenseCard) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="text-red-600 text-lg mb-4">{t('error')}</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            {t('tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  if (!tenseCard) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">{t('error')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <TenseCard tenseCard={tenseCard} showFullDetails />
    </div>
  );
}

// Mock data for development/fallback
function getMockTenseCard(tenseId: TenseId): TenseCardType | null {
  const mockCards: Record<TenseId, TenseCardType> = {
    present_simple: {
      tense_id: 'present_simple',
      name: 'Present Simple',
      forms: {
        affirmative: 'S + V(s/es)',
        negative: 'S + do/does not + V',
        question: 'Do/Does + S + V?'
      },
      usage_rules: [
        'Habits and routines',
        'General truths and facts',
        'Permanent situations',
        'Scheduled events in the future'
      ],
      time_markers: ['always', 'usually', 'often', 'sometimes', 'rarely', 'never', 'every day/week/month'],
      pitfalls: [
        'Forgetting to add -s/es with he/she/it',
        'Using continuous form for habits',
        'Incorrect question formation'
      ],
      minimal_pairs: [
        'Present Simple vs Present Continuous',
        'Present Simple vs Present Perfect'
      ],
      examples: {
        good: [
          'She works from home.',
          'Water boils at 100°C.',
          'I drink coffee every morning.',
          'The train leaves at 9 AM.'
        ],
        contrast: [
          'I am working now. (Present Continuous - action happening now)',
          'I have worked here for 5 years. (Present Perfect - experience)'
        ]
      }
    },
    present_continuous: {
      tense_id: 'present_continuous',
      name: 'Present Continuous',
      forms: {
        affirmative: 'S + am/is/are + V-ing',
        negative: 'S + am/is/are not + V-ing',
        question: 'Am/Is/Are + S + V-ing?'
      },
      usage_rules: [
        'Actions happening now',
        'Temporary situations',
        'Future arrangements',
        'Changing situations'
      ],
      time_markers: ['now', 'at the moment', 'currently', 'today', 'this week', 'these days'],
      pitfalls: [
        'Using with stative verbs (know, like, want)',
        'Incorrect -ing spelling',
        'Using for habits instead of present simple'
      ],
      minimal_pairs: [
        'Present Continuous vs Present Simple',
        'Present Continuous vs Future arrangements'
      ],
      examples: {
        good: [
          'I am studying English now.',
          'She is working late today.',
          'We are meeting tomorrow at 3 PM.',
          'The weather is getting warmer.'
        ],
        contrast: [
          'I study English. (Present Simple - habit)',
          'I will study tomorrow. (Future Simple - planned action)'
        ]
      }
    },
    // Add other tenses as needed for fallback...
    present_perfect: {
      tense_id: 'present_perfect',
      name: 'Present Perfect',
      forms: {
        affirmative: 'S + have/has + V3',
        negative: 'S + have/has not + V3',
        question: 'Have/Has + S + V3?'
      },
      usage_rules: [
        'Completed actions with present relevance',
        'Life experiences',
        'Actions in unfinished time periods',
        'Recent actions with just'
      ],
      time_markers: ['already', 'just', 'yet', 'ever', 'never', 'since', 'for', 'recently'],
      pitfalls: [
        'Using with specific past time markers',
        'Confusing with past simple',
        'Incorrect past participle forms'
      ],
      minimal_pairs: [
        'Present Perfect vs Past Simple',
        'Present Perfect vs Present Perfect Continuous'
      ],
      examples: {
        good: [
          'I have finished my homework.',
          'She has lived here for 5 years.',
          'Have you ever been to Japan?',
          'We have just arrived.'
        ],
        contrast: [
          'I finished my homework yesterday. (Past Simple - specific time)',
          'I have been working for 2 hours. (Present Perfect Continuous - duration)'
        ]
      }
    },
    // Simplified mock for other tenses
    present_perfect_continuous: { tense_id: 'present_perfect_continuous', name: 'Present Perfect Continuous', forms: { affirmative: 'S + have/has been + V-ing', negative: 'S + have/has not been + V-ing', question: 'Have/Has + S + been + V-ing?' }, usage_rules: ['Actions continuing from past to present'], time_markers: ['for', 'since'], pitfalls: ['Confusion with present perfect'], minimal_pairs: ['vs Present Perfect'], examples: { good: ['I have been studying for 2 hours.'], contrast: ['I have studied for 2 hours.'] } },
    past_simple: { tense_id: 'past_simple', name: 'Past Simple', forms: { affirmative: 'S + V2', negative: 'S + did not + V', question: 'Did + S + V?' }, usage_rules: ['Completed past actions'], time_markers: ['yesterday', 'ago', 'last'], pitfalls: ['Irregular verb forms'], minimal_pairs: ['vs Present Perfect'], examples: { good: ['I went to school yesterday.'], contrast: ['I have gone to school.'] } },
    past_continuous: { tense_id: 'past_continuous', name: 'Past Continuous', forms: { affirmative: 'S + was/were + V-ing', negative: 'S + was/were not + V-ing', question: 'Was/Were + S + V-ing?' }, usage_rules: ['Ongoing past actions'], time_markers: ['when', 'while'], pitfalls: ['Subject-verb agreement'], minimal_pairs: ['vs Past Simple'], examples: { good: ['I was studying when he called.'], contrast: ['I studied yesterday.'] } },
    past_perfect: { tense_id: 'past_perfect', name: 'Past Perfect', forms: { affirmative: 'S + had + V3', negative: 'S + had not + V3', question: 'Had + S + V3?' }, usage_rules: ['Earlier past actions'], time_markers: ['before', 'after', 'already'], pitfalls: ['Unnecessary usage'], minimal_pairs: ['vs Past Simple'], examples: { good: ['I had finished before he arrived.'], contrast: ['I finished before he arrived.'] } },
    past_perfect_continuous: { tense_id: 'past_perfect_continuous', name: 'Past Perfect Continuous', forms: { affirmative: 'S + had been + V-ing', negative: 'S + had not been + V-ing', question: 'Had + S + been + V-ing?' }, usage_rules: ['Duration before past point'], time_markers: ['for', 'since'], pitfalls: ['Overuse'], minimal_pairs: ['vs Past Perfect'], examples: { good: ['I had been waiting for an hour.'], contrast: ['I had waited for an hour.'] } },
    future_simple: { tense_id: 'future_simple', name: 'Future Simple', forms: { affirmative: 'S + will + V', negative: 'S + will not + V', question: 'Will + S + V?' }, usage_rules: ['Future predictions', 'Decisions'], time_markers: ['tomorrow', 'next', 'will'], pitfalls: ['vs going to'], minimal_pairs: ['vs Future Continuous'], examples: { good: ['I will call you tomorrow.'], contrast: ['I am going to call you.'] } },
    future_continuous: { tense_id: 'future_continuous', name: 'Future Continuous', forms: { affirmative: 'S + will be + V-ing', negative: 'S + will not be + V-ing', question: 'Will + S + be + V-ing?' }, usage_rules: ['Ongoing future actions'], time_markers: ['at this time tomorrow'], pitfalls: ['Unnecessary complexity'], minimal_pairs: ['vs Future Simple'], examples: { good: ['I will be working at 9 AM.'], contrast: ['I will work tomorrow.'] } },
    future_perfect: { tense_id: 'future_perfect', name: 'Future Perfect', forms: { affirmative: 'S + will have + V3', negative: 'S + will not have + V3', question: 'Will + S + have + V3?' }, usage_rules: ['Completed by future time'], time_markers: ['by then', 'by next week'], pitfalls: ['Rarely used'], minimal_pairs: ['vs Future Simple'], examples: { good: ['I will have finished by 5 PM.'], contrast: ['I will finish at 5 PM.'] } },
    future_perfect_continuous: { tense_id: 'future_perfect_continuous', name: 'Future Perfect Continuous', forms: { affirmative: 'S + will have been + V-ing', negative: 'S + will not have been + V-ing', question: 'Will + S + have been + V-ing?' }, usage_rules: ['Duration until future point'], time_markers: ['for', 'by the time'], pitfalls: ['Very rarely used'], minimal_pairs: ['vs Future Perfect'], examples: { good: ['I will have been working for 8 hours.'], contrast: ['I will have worked for 8 hours.'] } },
  };

  return mockCards[tenseId] || null;
}
