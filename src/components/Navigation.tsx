'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { BookOpen, Brain, BarChart3, MessageCircle, Home, Globe, User, LogOut, LogIn, Award } from 'lucide-react';
import { useLocale } from './LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { createClient } from '@/lib/supabase-browser';
import { Session } from '@supabase/supabase-js';

const navigation = [
  { name: 'home', href: '/', icon: Home },
  { name: 'learn', href: '/learn', icon: BookOpen },
  { name: 'practice', href: '/practice', icon: Brain },
  { name: 'progress', href: '/progress', icon: BarChart3 },
  { name: 'leaderboard', href: '/leaderboard', icon: Award },
  { name: 'ask', href: '/ask', icon: MessageCircle },
];

export function Navigation() {
  const pathname = usePathname();
  const { locale, setLocale } = useLocale();
  const { t } = useTranslation(locale);
  const [session, setSession] = useState<Session | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <Image 
                src="/assets/grammarLab_icon_small.png" 
                alt="GrammarLab" 
                width={160} 
                height={60}
                className=""
              />
          
            </Link>
          </div>

          <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-primary-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {t(item.name as any)}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-4">
            {/* Language Toggle */}
            <button
              onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
              className="flex items-center space-x-1 px-3 py-1 rounded-md text-sm bg-gray-100 hover:bg-gray-200 transition-colors"
              aria-label="Toggle language"
            >
              <Globe className="h-4 w-4" />
              <span className="font-medium">{locale.toUpperCase()}</span>
            </button>
            
            {/* Auth Menu */}
            <div className="relative">
              <button
                onClick={toggleMenu}
                className="flex items-center space-x-1 px-3 py-1 rounded-md text-sm bg-gray-100 hover:bg-gray-200 transition-colors"
                aria-label="Account menu"
              >
                <User className="h-4 w-4" />
                <span className="font-medium">
                  {session ? session.user.email?.split('@')[0] : 'Account'}
                </span>
              </button>
              
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
                  <div className="py-1">
                    {session ? (
                      <>
                        <div className="px-4 py-2 text-sm text-gray-700 border-b">
                          {session.user.email}
                        </div>
                        <Link
                          href="/profile"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <User className="h-4 w-4 mr-2" />
                          Profile Settings
                        </Link>
                        <Link
                          href="/auth/signout"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign out
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/auth/signin"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <LogIn className="h-4 w-4 mr-2" />
                          Sign in
                        </Link>
                        <Link
                          href="/auth/signup"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <User className="h-4 w-4 mr-2" />
                          Sign up
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="sm:hidden">
        <div className="pt-2 pb-3 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 border-primary-500 text-primary-700'
                    : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center">
                  <Icon className="h-4 w-4 mr-3" />
                  {t(item.name as any)}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
