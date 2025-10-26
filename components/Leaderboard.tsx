"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Flame, Crown } from 'lucide-react';
import { supabase, Profile } from '@/lib/supabase';

export function Leaderboard() {
  const [topChanters, setTopChanters] = useState<Profile[]>([]);
  const [topStreakers, setTopStreakers] = useState<Profile[]>([]);

  useEffect(() => {
    const fetchLeaderboards = async () => {
      const { data: chanters } = await supabase
        .from('profiles')
        .select('*')
        .order('total_jaap_count', { ascending: false })
        .limit(10);

      const { data: streakers } = await supabase
        .from('profiles')
        .select('*')
        .order('current_streak', { ascending: false })
        .limit(10);

      if (chanters) setTopChanters(chanters);
      if (streakers) setTopStreakers(streakers);
    };

    fetchLeaderboards();

    const interval = setInterval(fetchLeaderboards, 30000);
    return () => clearInterval(interval);
  }, []);

  const renderLeaderboardList = (profiles: Profile[], type: 'count' | 'streak') => (
    <div className="space-y-3">
      {profiles.map((profile, index) => (
        <div
          key={profile.id}
          className={`flex items-center gap-3 p-3 rounded-lg ${
            index === 0
              ? 'bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border-2 border-yellow-400'
              : index === 1
              ? 'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-800 dark:to-slate-800 border border-gray-300'
              : index === 2
              ? 'bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 border border-orange-300'
              : 'bg-accent'
          }`}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-background font-bold text-sm">
            {index === 0 ? (
              <Crown className="h-5 w-5 text-yellow-600" />
            ) : index === 1 ? (
              <Trophy className="h-5 w-5 text-gray-500" />
            ) : index === 2 ? (
              <Trophy className="h-5 w-5 text-orange-600" />
            ) : (
              index + 1
            )}
          </div>
          <Avatar>
            <AvatarFallback>
              {profile.full_name?.charAt(0).toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{profile.full_name || 'Anonymous'}</p>
            <p className="text-xs text-muted-foreground">
              {type === 'count'
                ? `${profile.total_jaap_count.toLocaleString()} jaaps`
                : `${profile.current_streak} day streak`}
            </p>
          </div>
          {type === 'count' ? (
            <Trophy className="h-5 w-5 text-orange-600" />
          ) : (
            <Flame className="h-5 w-5 text-red-600" />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="count" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="count">Top Chanters</TabsTrigger>
            <TabsTrigger value="streak">Top Streaks</TabsTrigger>
          </TabsList>
          <TabsContent value="count" className="mt-4">
            {topChanters.length > 0 ? (
              renderLeaderboardList(topChanters, 'count')
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>No data yet</p>
              </div>
            )}
          </TabsContent>
          <TabsContent value="streak" className="mt-4">
            {topStreakers.length > 0 ? (
              renderLeaderboardList(topStreakers, 'streak')
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Flame className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>No data yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
