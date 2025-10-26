"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Flame, Trophy, Target, Star, Zap } from 'lucide-react';
import { supabase, Achievement } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

type BadgeDefinition = {
  type: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
};

const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    type: 'first_mala',
    name: 'First Mala',
    description: 'Completed your first 108 jaaps',
    icon: <Star className="h-6 w-6" />,
    color: 'from-yellow-400 to-amber-500',
  },
  {
    type: 'count_1000',
    name: '1000 Jaaps',
    description: 'Chanted 1000+ times in one session',
    icon: <Trophy className="h-6 w-6" />,
    color: 'from-orange-400 to-red-500',
  },
  {
    type: 'streak_7',
    name: '7 Day Streak',
    description: 'Maintained a 7-day streak',
    icon: <Flame className="h-6 w-6" />,
    color: 'from-red-400 to-pink-500',
  },
  {
    type: 'streak_30',
    name: '30 Day Streak',
    description: 'Maintained a 30-day streak',
    icon: <Zap className="h-6 w-6" />,
    color: 'from-purple-400 to-pink-500',
  },
  {
    type: 'count_10000',
    name: '10K Champion',
    description: 'Reached 10,000 total jaaps',
    icon: <Award className="h-6 w-6" />,
    color: 'from-blue-400 to-cyan-500',
  },
  {
    type: 'count_100000',
    name: '100K Master',
    description: 'Reached 100,000 total jaaps',
    icon: <Target className="h-6 w-6" />,
    color: 'from-green-400 to-teal-500',
  },
];

export function AchievementsBadges() {
  const [earnedAchievements, setEarnedAchievements] = useState<Achievement[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchAchievements = async () => {
      const { data } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', user.id);

      if (data) {
        setEarnedAchievements(data);
      }
    };

    fetchAchievements();

    const channel = supabase
      .channel('achievements_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'achievements',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchAchievements();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const isEarned = (badgeType: string) => {
    return earnedAchievements.some((a) => a.badge_type === badgeType);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = isEarned(badge.type);
            return (
              <div
                key={badge.type}
                className={`p-4 rounded-lg border-2 transition-all ${
                  earned
                    ? `bg-gradient-to-br ${badge.color} text-white border-transparent shadow-lg`
                    : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 opacity-50 grayscale'
                }`}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`p-3 rounded-full ${
                      earned ? 'bg-white/20' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  >
                    {badge.icon}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{badge.name}</p>
                    <p className="text-xs mt-1 opacity-90">{badge.description}</p>
                  </div>
                  {earned && (
                    <Badge variant="secondary" className="text-xs">
                      Unlocked
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-3 bg-accent rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            {earnedAchievements.length} of {BADGE_DEFINITIONS.length} achievements unlocked
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
