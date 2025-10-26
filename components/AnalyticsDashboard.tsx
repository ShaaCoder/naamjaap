"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { supabase, JaapSession } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

type ChartData = {
  date: string;
  count: number;
};

export function AnalyticsDashboard() {
  const [dailyData, setDailyData] = useState<ChartData[]>([]);
  const [weeklyData, setWeeklyData] = useState<ChartData[]>([]);
  const [monthlyData, setMonthlyData] = useState<ChartData[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchAnalytics = async () => {
      const { data: sessions } = await supabase
        .from('jaap_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (sessions) {
        setDailyData(processDailyData(sessions));
        setWeeklyData(processWeeklyData(sessions));
        setMonthlyData(processMonthlyData(sessions));
      }
    };

    fetchAnalytics();
  }, [user]);

  const processDailyData = (sessions: JaapSession[]): ChartData[] => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const dataMap = new Map<string, number>();
    last7Days.forEach((date) => dataMap.set(date, 0));

    sessions.forEach((session) => {
      const date = session.created_at.split('T')[0];
      if (dataMap.has(date)) {
        dataMap.set(date, (dataMap.get(date) || 0) + session.count);
      }
    });

    return last7Days.map((date) => ({
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      count: dataMap.get(date) || 0,
    }));
  };

  const processWeeklyData = (sessions: JaapSession[]): ChartData[] => {
    const last4Weeks = Array.from({ length: 4 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - ((3 - i) * 7));
      return {
        start: new Date(date.setDate(date.getDate() - date.getDay())),
        end: new Date(date.setDate(date.getDate() + 6)),
      };
    });

    return last4Weeks.map((week, index) => {
      const count = sessions
        .filter((session) => {
          const sessionDate = new Date(session.created_at);
          return sessionDate >= week.start && sessionDate <= week.end;
        })
        .reduce((sum, session) => sum + session.count, 0);

      return {
        date: `Week ${index + 1}`,
        count,
      };
    });
  };

  const processMonthlyData = (sessions: JaapSession[]): ChartData[] => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      return date;
    });

    return last6Months.map((month) => {
      const count = sessions
        .filter((session) => {
          const sessionDate = new Date(session.created_at);
          return (
            sessionDate.getMonth() === month.getMonth() &&
            sessionDate.getFullYear() === month.getFullYear()
          );
        })
        .reduce((sum, session) => sum + session.count, 0);

      return {
        date: month.toLocaleDateString('en-US', { month: 'short' }),
        count,
      };
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="weekly" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="monthly" className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
