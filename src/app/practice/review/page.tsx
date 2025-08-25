'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { TrendingDown, BookOpen, Target, ArrowLeft } from 'lucide-react';
import { useLocale } from '@/components/LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { WeakSpotsResponse } from '@/types/weak-spots';
import { useRouter } from 'next/navigation';

export default function PracticeReviewPage() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const router = useRouter();
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  // Fetch weak spots data
  const {
    data: weakSpotsData,
    isLoading,
    error
  } = useQuery<WeakSpotsResponse>({
    queryKey: ['weakSpots'],
    queryFn: async () => {
      const response = await fetch('/api/weak-spots');
      if (!response.ok) {
        throw new Error('Failed to fetch weak spots data');
      }
      return response.json();
    }
  });

  const handlePracticeWeakSpots = async () => {
    try {
      setIsGeneratingQuiz(true);
      // Generate a quiz focused on weak spots
      const topics = weakSpotsData?.recommend_topics.slice(0, 3) || [];
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topics,
          difficulty: 3,
          length: 15,
          locale,
          seed: Math.floor(Math.random() * 10000),
        }),
      });

      if (response.ok) {
        // Redirect to practice with the generated quiz
        router.push('/practice');
      } else {
        throw new Error('Failed to generate review quiz');
      }
    } catch (error) {
      console.error('Error generating review quiz:', error);
      alert('Failed to generate review quiz. Please try again.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  // Format concept name for display (replace underscores with spaces and capitalize)
  const formatConceptName = (concept: string) => {
    return concept
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-500">
          <p>Failed to load weak spots data, please retry.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const noWeakSpots = !weakSpotsData || weakSpotsData.concepts.length === 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/practice" className="btn-outline p-2">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('myWeakSpots')}
          </h1>
          <p className="text-lg text-gray-600">
            Focus on your problem areas for faster improvement
          </p>
        </div>
      </div>

      {noWeakSpots ? (
        /* No weak spots */
        <div className="card text-center py-12">
          <Target className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Great Job! No Weak Spots Found
          </h2>
          <p className="text-gray-600 mb-6">
            You haven't made many mistakes recently. Keep up the good work!
          </p>
          <Link href="/practice" className="btn-primary">
            Take a New Quiz
          </Link>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card text-center bg-red-50">
              <TrendingDown className="h-8 w-8 text-red-600 mx-auto mb-3" />
              <div className="text-3xl font-bold text-red-600 mb-2">
                {weakSpotsData.concepts.length}
              </div>
              <div className="text-gray-600">Areas to Improve</div>
            </div>

            <div className="card text-center bg-blue-50">
              <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-3" />
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {weakSpotsData.concepts.reduce((sum, spot) => sum + spot.wrong, 0)}
              </div>
              <div className="text-gray-600">Total Mistakes</div>
            </div>

            <div className="card text-center bg-purple-50">
              <Target className="h-8 w-8 text-purple-600 mx-auto mb-3" />
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {weakSpotsData.recommend_topics.length}
              </div>
              <div className="text-gray-600">Recommended Topics</div>
            </div>
          </div>

          {/* Weak Spots List */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Your Problem Areas
            </h2>
            <div className="space-y-4">
              {weakSpotsData.concepts.map((concept, index) => (
                <div key={concept.concept_tag} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 capitalize">
                        {formatConceptName(concept.concept_tag)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {concept.wrong} mistakes • {concept.attempts} attempts • 
                        <span className="ml-1 font-medium text-red-600">
                          {(concept.wrong_rate * 100).toFixed(1)}% error rate
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right hidden md:block">
                      <div className="text-sm text-gray-500">Weakness Score</div>
                      <div className="font-bold text-red-600">{concept.score.toFixed(2)}</div>
                    </div>
                    <Link
                      href={`/learn#${concept.concept_tag}`}
                      className="btn-outline text-sm"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Recommended Topics */}
          {weakSpotsData.recommend_topics.length > 0 && (
            <div className="card bg-yellow-50">
              <h2 className="text-xl font-semibold text-yellow-900 mb-4">
                <span className="flex items-center">
                  <Target className="h-5 w-5 text-yellow-600 mr-2" />
                  Recommended Focus Areas
                </span>
              </h2>
              <div className="space-y-3">
                {weakSpotsData.recommend_topics.map((topic, index) => (
                  <div key={topic} className="flex items-center justify-between p-3 bg-yellow-100 bg-opacity-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-yellow-200 text-yellow-800 rounded-full flex items-center justify-center font-bold text-xs">
                        {index + 1}
                      </div>
                      <span className="font-medium text-yellow-900 capitalize">
                        {formatConceptName(topic)}
                      </span>
                    </div>
                    <Link
                      href={`/learn/${topic}`}
                      className="text-sm text-yellow-800 hover:text-yellow-900 underline"
                    >
                      Learn more
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handlePracticeWeakSpots}
              disabled={isGeneratingQuiz}
              className={`btn-primary px-8 py-3 text-lg ${isGeneratingQuiz ? 'opacity-75 cursor-wait' : ''}`}
            >
              {isGeneratingQuiz ? 'Generating Quiz...' : 'Practice Weak Spots (15 questions)'}
            </button>
            <Link href="/learn" className="btn-outline px-8 py-3 text-lg">
              Review Lessons
            </Link>
          </div>

          {/* Tips */}
          <div className="card bg-blue-50">
            <h3 className="font-semibold text-blue-900 mb-3">💡 Study Tips</h3>
            <ul className="space-y-2 text-blue-800 text-sm">
              <li>• Focus on one grammar concept at a time</li>
              <li>• Review the lesson before practicing</li>
              <li>• Pay attention to time markers and context clues</li>
              <li>• Practice regularly to reinforce learning</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
