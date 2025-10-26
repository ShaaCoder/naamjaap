"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { AuthForm } from '@/components/AuthForm';
import { Button } from '@/components/ui/button';
import { Sparkles, Trophy, Users, TrendingUp, Heart } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-6">
            <div className="flex justify-center mb-4">
              <div className="text-6xl">🙏</div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
              Naam Jaap
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Your spiritual companion for devotional chanting
            </p>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Track your jaaps, build streaks, join live sessions, and connect with a community of spiritual seekers
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="space-y-8">
              <div className="flex gap-4 items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-orange-200 dark:border-orange-800">
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                  <Heart className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Digital Mala Counter</h3>
                  <p className="text-muted-foreground">
                    Track your jaaps with tap or voice, complete with audio feedback saying 'Radhe Radhe'
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-red-200 dark:border-red-800">
                <div className="p-3 bg-red-100 dark:bg-red-900 rounded-full">
                  <Trophy className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Streaks & Achievements</h3>
                  <p className="text-muted-foreground">
                    Build daily streaks, unlock badges, and track your spiritual progress over time
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-blue-200 dark:border-blue-800">
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Live Sessions</h3>
                  <p className="text-muted-foreground">
                    Join or host live jaap sessions and chant together with the community in real-time
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-purple-200 dark:border-purple-800">
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Analytics & Insights</h3>
                  <p className="text-muted-foreground">
                    View detailed charts of your practice, set goals, and get AI-powered motivation
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-cyan-200 dark:border-cyan-800">
                <div className="p-3 bg-cyan-100 dark:bg-cyan-900 rounded-full">
                  <Sparkles className="h-6 w-6 text-cyan-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Meditation Mode</h3>
                  <p className="text-muted-foreground">
                    Practice guided breathing with calming visuals and background music
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <AuthForm />
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground italic">
              "Radhe Radhe" - Begin your spiritual journey today
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
