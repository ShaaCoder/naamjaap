"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Radio } from 'lucide-react';
import { supabase, LiveSession } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { MalaCounter } from './MalaCounter';

type LiveSessionWithHost = LiveSession & {
  profiles: {
    full_name: string | null;
  };
};

export function LiveSessions() {
  const [sessions, setSessions] = useState<LiveSessionWithHost[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchSessions = async () => {
    const { data, error } = await supabase
      .from('live_sessions')
      .select('*, profiles(full_name)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (data) {
      setSessions(data as LiveSessionWithHost[]);
    }
  };

  useEffect(() => {
    fetchSessions();

    const channel = supabase
      .channel('live_sessions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_sessions',
        },
        () => {
          fetchSessions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreateSession = async () => {
    if (!user || !title.trim()) return;

    try {
      const { data, error } = await supabase
        .from('live_sessions')
        .insert([
          {
            host_id: user.id,
            title,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast.success('Live session created!');
      setTitle('');
      setIsCreateOpen(false);
      setActiveSession(data.id);
      fetchSessions();
    } catch (error: any) {
      toast.error('Failed to create session: ' + error.message);
    }
  };

  const handleJoinSession = (sessionId: string) => {
    setActiveSession(sessionId);
  };

  const handleEndSession = async (sessionId: string) => {
    try {
      const { error } = await supabase
        .from('live_sessions')
        .update({ is_active: false, ended_at: new Date().toISOString() })
        .eq('id', sessionId);

      if (error) throw error;

      toast.success('Session ended');
      setActiveSession(null);
      fetchSessions();
    } catch (error: any) {
      toast.error('Failed to end session: ' + error.message);
    }
  };

  const handleSessionComplete = async (count: number, duration: number) => {
    if (!activeSession) return;

    try {
      const session = sessions.find((s) => s.id === activeSession);
      if (session) {
        await supabase
          .from('live_sessions')
          .update({
            total_jaaps: session.total_jaaps + count,
            total_participants: session.total_participants + 1,
          })
          .eq('id', activeSession);
      }

      setActiveSession(null);
      fetchSessions();
    } catch (error) {
      console.error('Error updating live session:', error);
    }
  };

  if (activeSession) {
    const session = sessions.find((s) => s.id === activeSession);
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Radio className="h-5 w-5 text-red-500 animate-pulse" />
                  {session?.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Hosted by {session?.profiles.full_name || 'Anonymous'}
                </p>
              </div>
              {session?.host_id === user?.id && (
                <Button variant="destructive" onClick={() => handleEndSession(activeSession)}>
                  End Session
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-4 text-center">
                <div className="flex-1 p-3 bg-accent rounded-lg">
                  <p className="text-2xl font-bold">{session?.total_participants || 0}</p>
                  <p className="text-xs text-muted-foreground">Participants</p>
                </div>
                <div className="flex-1 p-3 bg-accent rounded-lg">
                  <p className="text-2xl font-bold">{session?.total_jaaps || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Jaaps</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <MalaCounter liveSessionId={activeSession} onSessionComplete={handleSessionComplete} />

        <Button variant="outline" onClick={() => setActiveSession(null)} className="w-full">
          Leave Session
        </Button>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Radio className="h-5 w-5" />
          Live Sessions
        </CardTitle>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Host Session
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Live Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Session Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Morning Jaap Together"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <Button onClick={handleCreateSession} className="w-full">
                Create & Start
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Radio className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>No active sessions</p>
            <p className="text-xs mt-1">Host a session to chant with others!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="p-4 border rounded-lg hover:bg-accent transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-semibold flex items-center gap-2">
                      {session.title}
                      <Badge variant="secondary" className="text-xs">
                        <Radio className="h-3 w-3 mr-1 text-red-500 animate-pulse" />
                        Live
                      </Badge>
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      by {session.profiles.full_name || 'Anonymous'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {session.total_participants}
                    </span>
                    <span>{session.total_jaaps} jaaps</span>
                  </div>
                  <Button size="sm" onClick={() => handleJoinSession(session.id)}>
                    Join
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
