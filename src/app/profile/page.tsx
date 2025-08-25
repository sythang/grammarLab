'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Mail, Globe, Shield } from 'lucide-react';
import Link from 'next/link';

interface Profile {
  id: string;
  display_name: string;
  locale: string;
  opt_out_leaderboard: boolean;
  created_at: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<any>(null);
  const [displayName, setDisplayName] = useState('');
  const [locale, setLocale] = useState('en');
  const [optOutLeaderboard, setOptOutLeaderboard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          router.push('/auth/signin');
          return;
        }

        setUser(session.user);

        // Get profile from API
        const response = await fetch('/api/profile');
        if (response.ok) {
          const profileData = await response.json();
          setProfile(profileData);
          setDisplayName(profileData.display_name);
          setLocale(profileData.locale);
          setOptOutLeaderboard(profileData.opt_out_leaderboard);
        } else {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to load profile');
        }
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [supabase, router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      if (!user?.id) {
        setError('User not authenticated');
        return;
      }

      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          display_name: displayName,
          locale: locale,
          opt_out_leaderboard: optOutLeaderboard
        })
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setSuccess('Profile updated successfully!');
        setProfile(updatedProfile);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save changes');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="space-y-4">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/progress" className="btn-outline p-2">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-lg text-gray-600">Manage your account preferences</p>
        </div>
      </div>

      {/* User Info */}
      <div className="card bg-gray-50">
        <div className="flex items-center space-x-3 mb-4">
          <User className="h-5 w-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Account Information</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium flex items-center">
              <Mail className="h-4 w-4 text-gray-400 mr-2" />
              {user?.email}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Member since</p>
            <p className="font-medium">
              {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}
        
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
              Display Name
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="How should we call you?"
            />
            <p className="text-xs text-gray-500 mt-1">This name will be shown on the leaderboard and in your progress</p>
          </div>

          <div>
            <label htmlFor="locale" className="block text-sm font-medium text-gray-700 mb-1">
              <Globe className="h-4 w-4 inline mr-2" />
              Language
            </label>
            <select
              id="locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="en">English</option>
              <option value="vi">Tiếng Việt</option>
            </select>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700 flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              Privacy Settings
            </h3>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={optOutLeaderboard}
                onChange={(e) => setOptOutLeaderboard(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Hide from leaderboard</span>
                <p className="text-xs text-gray-500">Your scores will not appear on the public leaderboard</p>
              </div>
            </label>
          </div>

          <div className="flex justify-end space-x-4">
            <Link href="/progress" className="btn-outline px-6 py-2">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-6 py-2"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
