"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MalaCounter } from '@/components/MalaCounter';
import { ProfileStats } from '@/components/ProfileStats';
import { GoalsManager } from '@/components/GoalsManager';
import { GlobalFeed } from '@/components/GlobalFeed';
import { Leaderboard } from '@/components/Leaderboard';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { MeditationMode } from '@/components/MeditationMode';
import { AIAssistant } from '@/components/AIAssistant';
import { LiveSessions } from '@/components/LiveSessions';
import { AchievementsBadges } from '@/components/AchievementsBadges';
import { ChantSelector } from '@/components/ChantSelector';
import { LogOut, User } from 'lucide-react';

export default function DashboardPage() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-2xl">🙏</div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              Naam Jaap
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">{profile.full_name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <ProfileStats profile={profile} />

          <Tabs defaultValue="jaap" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="jaap">Jaap</TabsTrigger>
              <TabsTrigger value="live">Live Sessions</TabsTrigger>
              <TabsTrigger value="meditation">Meditation</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="community">Community</TabsTrigger>
            </TabsList>

            <TabsContent value="jaap" className="space-y-6 mt-6">
              <ChantSelector />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <MalaCounter />
                  <GoalsManager />
                </div>
                <div className="space-y-6">
                  <AIAssistant />
                  <AchievementsBadges />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="live" className="space-y-6 mt-6">
              <LiveSessions />
            </TabsContent>

            <TabsContent value="meditation" className="space-y-6 mt-6">
              <MeditationMode />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="lg:col-span-2">
                  <AnalyticsDashboard />
                </div>
                <GoalsManager />
                <AchievementsBadges />
              </div>
            </TabsContent>

            <TabsContent value="community" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlobalFeed />
                <Leaderboard />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
