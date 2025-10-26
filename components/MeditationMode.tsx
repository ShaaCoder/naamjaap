"use client";

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

export function MeditationMode() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  useEffect(() => {
    if (isPlaying) {
      const phases = ['inhale', 'hold', 'exhale', 'hold'] as const;
      const durations = [4000, 4000, 4000, 4000];
      let currentPhaseIndex = 0;

      const cyclePhase = () => {
        setBreathPhase(phases[currentPhaseIndex % 4] as any);
        currentPhaseIndex++;
      };

      cyclePhase();
      const interval = setInterval(cyclePhase, durations[currentPhaseIndex % 4]);

      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('/meditation-sound.mp3');
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (audioRef.current && audioEnabled) {
        audioRef.current.pause();
      }
    } else {
      setIsPlaying(true);
      if (audioRef.current && audioEnabled) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  const handleAudioToggle = () => {
    const newAudioState = !audioEnabled;
    setAudioEnabled(newAudioState);

    if (audioRef.current) {
      if (newAudioState && isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 dark:from-blue-950 dark:via-cyan-950 dark:to-teal-950 border-blue-200 dark:border-blue-800 min-h-[500px] flex flex-col items-center justify-center">
      <div className="text-center space-y-8">
        <div className="relative">
          <div
            className={`w-64 h-64 rounded-full transition-all duration-4000 ease-in-out ${
              breathPhase === 'inhale'
                ? 'bg-gradient-to-br from-blue-300 to-cyan-300 dark:from-blue-600 dark:to-cyan-600 scale-100'
                : breathPhase === 'exhale'
                ? 'bg-gradient-to-br from-teal-300 to-green-300 dark:from-teal-600 dark:to-green-600 scale-75'
                : 'bg-gradient-to-br from-purple-300 to-pink-300 dark:from-purple-600 dark:to-pink-600 scale-90'
            } flex items-center justify-center shadow-2xl`}
          >
            <div className="text-white text-2xl font-light">
              {breathPhase === 'inhale' && 'Breathe In'}
              {breathPhase === 'exhale' && 'Breathe Out'}
              {breathPhase === 'hold' && 'Hold'}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-blue-900 dark:text-blue-100">
            Meditation Mode
          </h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Follow the breathing pattern. Inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4.
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Button
            size="lg"
            onClick={handlePlayPause}
            className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            {isPlaying ? (
              <>
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start
              </>
            )}
          </Button>
          <Button variant="outline" size="lg" onClick={handleAudioToggle}>
            {audioEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>

        <div className="text-xs text-muted-foreground italic">
          Note: Background music will play when available
        </div>
      </div>
    </Card>
  );
}
