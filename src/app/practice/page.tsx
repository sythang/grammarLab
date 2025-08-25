'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TenseId, Difficulty, Quiz, QuizGrade } from '@/types';
import { QuestionMCQ } from '@/components/QuestionMCQ';
import { ResultsBreakdown } from '@/components/ResultsBreakdown';
import { ExplanationAccordion } from '@/components/ExplanationAccordion';
import { useLocale } from '@/components/LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { Brain, Clock, Target, TrendingUp } from 'lucide-react';

type PracticeState = 'setup' | 'quiz' | 'results';

export default function PracticePage() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  
  const [state, setState] = useState<PracticeState>('setup');
  const [selectedTopics, setSelectedTopics] = useState<TenseId[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>(3);
  const [length, setLength] = useState(20);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [quizResults, setQuizResults] = useState<QuizGrade | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTopicToggle = (tenseId: TenseId) => {
    setSelectedTopics(prev => 
      prev.includes(tenseId)
        ? prev.filter(t => t !== tenseId)
        : [...prev, tenseId]
    );
  };

  const handleStartQuiz = async () => {
    if (selectedTopics.length === 0) {
      alert('Please select at least one topic');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topics: selectedTopics,
          difficulty,
          length,
          locale,
          seed: Math.floor(Math.random() * 10000),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate quiz');
      }

      const quiz = await response.json();
      setCurrentQuiz(quiz);
      setUserAnswers(new Array(quiz.items.length).fill(-1));
      setCurrentQuestionIndex(0);
      setState('quiz');
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('Failed to generate quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < (currentQuiz?.items.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!currentQuiz) return;

    // Check if all questions are answered
    const unansweredCount = userAnswers.filter(answer => answer === -1).length;
    if (unansweredCount > 0) {
      const proceed = confirm(`You have ${unansweredCount} unanswered questions. Submit anyway?`);
      if (!proceed) return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/quiz/grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quiz_json: currentQuiz,
          user_answers: userAnswers,
          locale,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to grade quiz');
      }

      const results = await response.json();
      setQuizResults(results);
      setState('results');
    } catch (error) {
      console.error('Error grading quiz:', error);
      alert('Failed to grade quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFlag = () => {
    if (!currentQuiz) return;
    const questionId = currentQuiz.items[currentQuestionIndex].qid;
    const newFlagged = new Set(flaggedQuestions);
    if (newFlagged.has(questionId)) {
      newFlagged.delete(questionId);
    } else {
      newFlagged.add(questionId);
    }
    setFlaggedQuestions(newFlagged);
  };

  const handlePracticeWeakSpots = () => {
    // This would navigate to a weak spots practice session
    alert('Practice weak spots feature coming soon!');
  };

  const resetQuiz = () => {
    setState('setup');
    setCurrentQuiz(null);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setFlaggedQuestions(new Set());
    setQuizResults(null);
  };

  // Setup State
  if (state === 'setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {t('quickQuiz')}
          </h1>
          <p className="text-lg text-gray-600">
            Test your grammar knowledge with AI-generated questions
          </p>
        </div>

        <div className="space-y-8">
          {/* Quick Options */}
          <div className="grid md:grid-cols-3 gap-6">
            <QuickOptionCard
              icon={<Brain className="h-8 w-8 text-blue-600" />}
              title="Mixed Review"
              description="All 12 tenses, medium difficulty"
              onClick={() => {
                setSelectedTopics(ALL_TENSE_IDS);
                setDifficulty(3);
                setLength(20);
              }}
            />
            <QuickOptionCard
              icon={<Clock className="h-8 w-8 text-green-600" />}
              title="Quick Test"
              description="10 questions, easy level"
              onClick={() => {
                setSelectedTopics(['present_simple', 'present_continuous']);
                setDifficulty(2);
                setLength(10);
              }}
            />
            <Link href="/practice/review" className="card-hover">
              <div className="text-center">
                <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">My Weak Spots</h3>
                <p className="text-gray-600 text-sm">Practice your problem areas</p>
              </div>
            </Link>
          </div>

          {/* Custom Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Custom Quiz Settings
            </h2>

            {/* Topics Selection */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">{t('chooseTopics')}</h3>
              <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3">
                {ALL_TENSE_IDS.map((tenseId) => (
                  <label key={tenseId} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTopics.includes(tenseId)}
                      onChange={() => handleTopicToggle(tenseId)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">
                      {getTenseName(tenseId)}
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex space-x-3">
                <button
                  onClick={() => setSelectedTopics(ALL_TENSE_IDS)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedTopics([])}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Length */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">{t('chooseLength')}</h3>
              <div className="flex space-x-4">
                {[15, 20, 25, 30].map((num) => (
                  <label key={num} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="length"
                      value={num}
                      checked={length === num}
                      onChange={() => setLength(num)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{num} questions</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">{t('chooseDifficulty')}</h3>
              <div className="flex space-x-4">
                {[
                  { value: 1, label: 'Very Easy' },
                  { value: 2, label: 'Easy' },
                  { value: 3, label: 'Medium' },
                  { value: 4, label: 'Hard' },
                  { value: 5, label: 'Very Hard' },
                ].map(({ value, label }) => (
                  <label key={value} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="difficulty"
                      value={value}
                      checked={difficulty === value}
                      onChange={() => setDifficulty(value as Difficulty)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartQuiz}
              disabled={loading || selectedTopics.length === 0}
              className="btn-primary w-full py-3 text-lg disabled:opacity-50"
            >
              {loading ? t('loading') : t('startQuiz')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz State
  if (state === 'quiz' && currentQuiz) {
    const currentQuestion = currentQuiz.items[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === currentQuiz.items.length - 1;
    const canProceed = userAnswers[currentQuestionIndex] !== -1;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <QuestionMCQ
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          totalQuestions={currentQuiz.items.length}
          selectedAnswer={userAnswers[currentQuestionIndex] === -1 ? undefined : userAnswers[currentQuestionIndex]}
          onAnswerSelect={handleAnswerSelect}
          onFlag={handleFlag}
          isFlagged={flaggedQuestions.has(currentQuestion.qid)}
        />

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="px-4 py-2 btn-outline disabled:opacity-50"
          >
            {t('previous')}
          </button>

          <div className="text-sm text-gray-500">
            {t('question')} {currentQuestionIndex + 1} {t('of')} {currentQuiz.items.length}
          </div>

          {isLastQuestion ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={loading}
              className="px-4 py-2 btn-primary"
            >
              {loading ? t('loading') : t('submit')}
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!canProceed}
              className="px-4 py-2 btn-primary disabled:opacity-50"
            >
              {t('next')}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Results State
  if (state === 'results' && quizResults && currentQuiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ResultsBreakdown
          results={quizResults}
          userAnswers={userAnswers}
          onPracticeWeakSpots={handlePracticeWeakSpots}
        />

        <ExplanationAccordion
          items={quizResults.items}
          questions={currentQuiz.items}
          userAnswers={userAnswers}
        />

        <div className="text-center">
          <button
            onClick={resetQuiz}
            className="px-4 py-2 btn-primary"
          >
            Take Another Quiz
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function QuickOptionCard({ 
  icon, 
  title, 
  description, 
  onClick 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  onClick: () => void; 
}) {
  return (
    <button onClick={onClick} className="card-hover text-center">
      <div className="mb-4 flex justify-center">{icon}</div>
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </button>
  );
}

const ALL_TENSE_IDS: TenseId[] = [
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
