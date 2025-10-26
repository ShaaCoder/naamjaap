"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Activity } from 'lucide-react';
import { supabase, GlobalFeedItem } from '@/lib/supabase';

type FeedItemWithProfile = GlobalFeedItem & {
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
  };
};

export function GlobalFeed() {
  const [feedItems, setFeedItems] = useState<FeedItemWithProfile[]>([]);

  const fetchFeed = async () => {
    const { data, error } = await supabase
      .from('global_feed')
      .select('*, profiles(full_name, avatar_url)')
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) {
      setFeedItems(data as FeedItemWithProfile[]);
    }
  };

  useEffect(() => {
    fetchFeed();

    const channel = supabase
      .channel('global_feed_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'global_feed',
        },
        () => {
          fetchFeed();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Community Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {feedItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>No recent activity</p>
            </div>
          ) : (
            feedItems.map((item) => (
              <div key={item.id} className="flex gap-3 items-start p-3 rounded-lg hover:bg-accent transition-colors">
                <Avatar>
                  <AvatarFallback>
                    {item.profiles.full_name?.charAt(0).toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold">
                      {item.profiles.full_name || 'Anonymous'}
                    </span>{' '}
                    {item.message}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {getTimeAgo(item.created_at)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
