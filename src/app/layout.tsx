import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Navigation } from '@/components/Navigation';
import { LocaleProvider } from '@/components/LocaleProvider';
import { ReactQueryProvider } from '@/providers/ReactQueryProvider';
// Vercel Speed Insights for performance monitoring
import { SpeedInsights } from '@vercel/speed-insights/next';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GrammarLab - Master English Grammar',
  description: 'Learn and practice the 12 English tenses with interactive quizzes and AI-powered feedback',
  keywords: ['English grammar', 'tenses', 'learning', 'practice', 'quiz'],
  authors: [{ name: 'GrammarLab Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full`}>
        <ReactQueryProvider>
          <LocaleProvider>
            <div className="min-h-full flex flex-col">
              <Navigation />
              <main className="flex-1">
                {children}
              </main>
              <footer className="bg-gray-800 text-white py-8 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center">
                    <p>&copy; 2025 GrammarLab. All rights reserved.</p>
                    <p className="text-gray-400 text-sm mt-2">
                      Master the 12 English tenses with confidence
                    </p>
                  </div>
                </div>
              </footer>
            </div>
          </LocaleProvider>
        </ReactQueryProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
