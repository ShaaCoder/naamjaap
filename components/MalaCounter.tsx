"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

type MalaCounterProps = {
  onSessionComplete?: (count: number, duration: number) => void;
  liveSessionId?: string | null;
};

export function MalaCounter({ onSessionComplete, liveSessionId }: MalaCounterProps) {
  const [count, setCount] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { user, profile, refreshProfile } = useAuth();

  const getChantText = () => {
    if (!profile) return 'Radhe Radhe';
    if (profile.chant_preference === 'Custom' && profile.custom_chant) {
      return profile.custom_chant;
    }
    return profile.chant_preference;
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && audioEnabled) {
      const chantText = getChantText();
      const utterance = new SpeechSynthesisUtterance();
      utterance.text = chantText;
      utterance.rate = 1.2;
      utterance.volume = 0.8;
      audioRef.current = utterance as any;
    }
  }, [audioEnabled, profile]);

  const playAudio = () => {
    if (audioEnabled && typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
      const chantText = getChantText();
      const utterance = new SpeechSynthesisUtterance(chantText);
      utterance.rate = 1.2;
      utterance.volume = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleTap = () => {
    if (!isActive) {
      setIsActive(true);
      setStartTime(new Date());
    }

    setCount((prev) => prev + 1);
    playAudio();

    if ((count + 1) % 108 === 0) {
      toast.success(`🙏 Completed ${Math.floor((count + 1) / 108)} Mala!`);
    }
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleResume = () => {
    setIsActive(true);
    if (!startTime) {
      setStartTime(new Date());
    }
  };

  const handleComplete = async () => {
    if (!user || !startTime) return;

    const endTime = new Date();
    const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

    try {
      const { error: sessionError } = await supabase.from('jaap_sessions').insert([
        {
          user_id: user.id,
          count,
          duration_seconds: durationSeconds,
          session_type: liveSessionId ? 'live' : 'solo',
          live_session_id: liveSessionId,
        },
      ]);

      if (sessionError) throw sessionError;

      const newTotalCount = (profile?.total_jaap_count || 0) + count;
      const today = new Date().toISOString().split('T')[0];
      const lastJaapDate = profile?.last_jaap_date;

      let newStreak = profile?.current_streak || 0;
      if (lastJaapDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastJaapDate === yesterdayStr) {
          newStreak += 1;
        } else if (lastJaapDate !== today) {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      const newLongestStreak = Math.max(newStreak, profile?.longest_streak || 0);

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          total_jaap_count: newTotalCount,
          current_streak: newStreak,
          longest_streak: newLongestStreak,
          last_jaap_date: today,
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      if (count >= 1000 || newStreak === 7 || newStreak === 30 || count === 108) {
        const achievements = [];
        if (count >= 1000) achievements.push('count_1000');
        if (count === 108) achievements.push('first_mala');
        if (newStreak === 7) achievements.push('streak_7');
        if (newStreak === 30) achievements.push('streak_30');

        for (const badge of achievements) {
          await supabase.from('achievements').insert([
            { user_id: user.id, badge_type: badge },
          ]).select();
        }
      }

      if (count >= 108 || count >= 500 || newStreak % 7 === 0) {
        let message = '';
        if (count >= 500) {
          message = `completed an amazing ${count} jaaps in one session! 🎉`;
        } else if (count >= 108) {
          message = `completed ${Math.floor(count / 108)} mala (${count} jaaps)! 🙏`;
        } else if (newStreak % 7 === 0) {
          message = `achieved a ${newStreak}-day streak! 🔥`;
        }

        if (message) {
          await supabase.from('global_feed').insert([
            {
              user_id: user.id,
              action_type: count >= 108 ? 'jaap_milestone' : 'streak_milestone',
              message,
              count: count >= 108 ? count : newStreak,
            },
          ]);
        }
      }

      await refreshProfile();

      toast.success(`Session saved! ${count} jaaps in ${Math.floor(durationSeconds / 60)} minutes`);

      if (onSessionComplete) {
        onSessionComplete(count, durationSeconds);
      }

      setCount(0);
      setIsActive(false);
      setStartTime(null);
    } catch (error: any) {
      toast.error('Failed to save session: ' + error.message);
    }
  };

  const handleReset = () => {
    setCount(0);
    setIsActive(false);
    setStartTime(null);
  };

  const progress = (count % 108) / 108;

  return (
    <Card className="p-8 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950 dark:to-amber-950 border-2 border-orange-200 dark:border-orange-800">
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <div className="w-64 h-64 relative">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-orange-200 dark:text-orange-900"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 120}`}
                strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress)}`}
                className="text-orange-500 dark:text-orange-400 transition-all duration-300"
                strokeLinecap="round"
              />
            </svg>
            <button
              onClick={handleTap}
              className="absolute inset-0 m-4 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 dark:from-orange-600 dark:to-amber-700 flex items-center justify-center text-white font-bold text-6xl hover:scale-105 active:scale-95 transition-transform shadow-xl"
            >
              {count}
            </button>
          </div>
        </div>

        <div className="text-center space-y-2">
          <p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
            {getChantText()}
          </p>
          <p className="text-sm text-muted-foreground">
            {Math.floor(count / 108)} Mala{count >= 216 ? 's' : ''} + {count % 108} Jaaps
          </p>
          <p className="text-xs text-muted-foreground">
            Tap the circle or press spacebar
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setAudioEnabled(!audioEnabled)}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>

          {isActive ? (
            <Button variant="outline" size="icon" onClick={handlePause}>
              <Pause className="h-4 w-4" />
            </Button>
          ) : count > 0 ? (
            <Button variant="outline" size="icon" onClick={handleResume}>
              <Play className="h-4 w-4" />
            </Button>
          ) : null}

          <Button variant="outline" size="icon" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {count > 0 && (
          <Button onClick={handleComplete} className="w-full" size="lg">
            Complete Session
          </Button>
        )}
      </div>
    </Card>
  );
}
