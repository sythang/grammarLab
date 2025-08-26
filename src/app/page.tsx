import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Brain, BarChart3, MessageCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <div className="flex justify-center mb-8">
            <Image 
              src="/assets/grammarLab_icon.png" 
              alt="GrammarLab Logo" 
              width={400} 
              height={155}
              className="h-30 w-30"
            />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Welcome to <span className="text-primary-600">GrammarLab</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Master the 12 English tenses with interactive learning, AI-powered practice,
            and personalized feedback. From beginner to advanced levels.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/learn" 
              className="btn-primary px-8 py-3 text-lg"
            >
              Start Learning
            </Link>
            <Link 
              href="/practice" 
              className="btn-outline px-8 py-3 text-lg"
            >
              Take a Quiz
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<BookOpen className="h-8 w-8 text-primary-600" />}
            title="Learn 12 Tenses"
            description="Comprehensive lessons covering all English tenses with clear explanations and examples"
            href="/learn"
          />
          <FeatureCard
            icon={<Brain className="h-8 w-8 text-primary-600" />}
            title="Practice Quizzes"
            description="AI-generated quizzes with multiple choice questions and instant feedback"
            href="/practice"
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-primary-600" />}
            title="Track Progress"
            description="Monitor your learning journey and identify areas for improvement"
            href="/progress"
          />
          <FeatureCard
            icon={<MessageCircle className="h-8 w-8 text-primary-600" />}
            title="Ask AI"
            description="Get instant answers to your grammar questions from our AI tutor"
            href="/ask"
          />
        </div>
      </div>

      {/* Tenses Overview */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Master All 12 English Tenses
            </h2>
            <p className="text-lg text-gray-600">
              From present simple to future perfect continuous
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
            {TENSES.map((tense) => (
              <Link
                key={tense.id}
                href={`/learn/${tense.id}`}
                className="card-hover text-center p-4"
              >
                <h3 className="font-semibold text-gray-900 mb-2">{tense.name}</h3>
                <p className="text-sm text-gray-600">{tense.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description, 
  href 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  href: string; 
}) {
  return (
    <Link href={href} className="card-hover text-center group">
      <div className="mb-4 flex justify-center">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
        {title}
      </h3>
      <p className="text-gray-600">{description}</p>
    </Link>
  );
}

const TENSES = [
  { id: 'present_simple', name: 'Present Simple', description: 'I work' },
  { id: 'present_continuous', name: 'Present Continuous', description: 'I am working' },
  { id: 'present_perfect', name: 'Present Perfect', description: 'I have worked' },
  { id: 'present_perfect_continuous', name: 'Present Perfect Continuous', description: 'I have been working' },
  { id: 'past_simple', name: 'Past Simple', description: 'I worked' },
  { id: 'past_continuous', name: 'Past Continuous', description: 'I was working' },
  { id: 'past_perfect', name: 'Past Perfect', description: 'I had worked' },
  { id: 'past_perfect_continuous', name: 'Past Perfect Continuous', description: 'I had been working' },
  { id: 'future_simple', name: 'Future Simple', description: 'I will work' },
  { id: 'future_continuous', name: 'Future Continuous', description: 'I will be working' },
  { id: 'future_perfect', name: 'Future Perfect', description: 'I will have worked' },
  { id: 'future_perfect_continuous', name: 'Future Perfect Continuous', description: 'I will have been working' },
];
