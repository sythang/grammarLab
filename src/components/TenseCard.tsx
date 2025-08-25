'use client';

import Link from 'next/link';
import { TenseCard as TenseCardType } from '@/types';
import { useLocale } from './LocaleProvider';
import { useTranslation } from '@/lib/i18n';

interface TenseCardProps {
  tenseCard: TenseCardType;
  showFullDetails?: boolean;
}

export function TenseCard({ tenseCard, showFullDetails = false }: TenseCardProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!showFullDetails) {
    return (
      <Link
        href={`/learn/${tenseCard.tense_id}`}
        className="card-hover group"
      >
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
            {tenseCard.name}
          </h3>
          <div className="text-sm text-gray-600 mb-4">
            <p className="font-medium">{tenseCard.forms.affirmative}</p>
          </div>
          <div className="flex flex-wrap gap-1 justify-center">
            {tenseCard.usage_rules.slice(0, 2).map((rule, index) => (
              <span
                key={index}
                className="inline-block px-2 py-1 text-xs bg-primary-100 text-primary-800 rounded-full"
              >
                {rule}
              </span>
            ))}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {tenseCard.name}
        </h1>
        <p className="text-lg text-gray-600">
          {t('tenseDescription')}
        </p>
      </div>

      {/* Forms */}
      <section className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Forms</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <h3 className="font-medium text-green-800 mb-2">Affirmative</h3>
            <code className="text-sm text-green-700 bg-green-100 px-2 py-1 rounded">
              {tenseCard.forms.affirmative}
            </code>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <h3 className="font-medium text-red-800 mb-2">Negative</h3>
            <code className="text-sm text-red-700 bg-red-100 px-2 py-1 rounded">
              {tenseCard.forms.negative}
            </code>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-800 mb-2">Question</h3>
            <code className="text-sm text-blue-700 bg-blue-100 px-2 py-1 rounded">
              {tenseCard.forms.question}
            </code>
          </div>
        </div>
      </section>

      {/* Usage Rules */}
      <section className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Usage</h2>
        <ul className="space-y-2">
          {tenseCard.usage_rules.map((rule, index) => (
            <li key={index} className="flex items-start">
              <span className="inline-block w-6 h-6 bg-primary-100 text-primary-800 text-sm font-medium rounded-full flex items-center justify-center mr-3 mt-0.5">
                {index + 1}
              </span>
              <span className="text-gray-700">{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Time Markers */}
      <section className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Time Markers</h2>
        <div className="flex flex-wrap gap-2">
          {tenseCard.time_markers.map((marker, index) => (
            <span
              key={index}
              className="inline-block px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full"
            >
              {marker}
            </span>
          ))}
        </div>
      </section>

      {/* Examples */}
      <section className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Examples</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-green-800 mb-2">✓ Good Examples</h3>
            <ul className="space-y-1">
              {tenseCard.examples.good.map((example, index) => (
                <li key={index} className="text-gray-700 pl-4 border-l-2 border-green-300">
                  "{example}"
                </li>
              ))}
            </ul>
          </div>
          {tenseCard.examples.contrast.length > 0 && (
            <div>
              <h3 className="font-medium text-orange-800 mb-2">⚡ Contrast Examples</h3>
              <ul className="space-y-1">
                {tenseCard.examples.contrast.map((example, index) => (
                  <li key={index} className="text-gray-700 pl-4 border-l-2 border-orange-300">
                    "{example}"
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Pitfalls */}
      {tenseCard.pitfalls.length > 0 && (
        <section className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Common Pitfalls</h2>
          <ul className="space-y-2">
            {tenseCard.pitfalls.map((pitfall, index) => (
              <li key={index} className="flex items-start">
                <span className="text-red-500 mr-2">⚠️</span>
                <span className="text-gray-700">{pitfall}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Minimal Pairs */}
      {tenseCard.minimal_pairs.length > 0 && (
        <section className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Compare With</h2>
          <div className="flex flex-wrap gap-2">
            {tenseCard.minimal_pairs.map((pair, index) => (
              <span
                key={index}
                className="inline-block px-3 py-1 text-sm bg-purple-100 text-purple-800 rounded-full"
              >
                {pair}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Practice CTA */}
      <div className="text-center">
        <Link
          href={`/practice?topics=${tenseCard.tense_id}`}
          className="btn-primary px-8 py-3 text-lg"
        >
          {t('practiceThisTense')}
        </Link>
      </div>
    </div>
  );
}
