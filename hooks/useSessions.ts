// hooks/useSessions.ts
// Fetches and manages focus sessions from Firestore.

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAppStore } from '@/contexts/store';
import { getUserSessions, createFocusSession, calculateStreak } from '@/lib/firestore';
import type { FocusSession } from '@/types';
import toast from 'react-hot-toast';

export function useSessions() {
  const { user } = useAuth();
  const { sessions, setSessions, addSession } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [streak, setStreak] = useState(0);

  const fetchSessions = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getUserSessions(user.uid);
      setSessions(data);
      setStreak(calculateStreak(data));
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    } finally {
      setLoading(false);
    }
  }, [user, setSessions]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const saveSession = async (session: Omit<FocusSession, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    try {
      const id = await createFocusSession(user.uid, session);
      const newSession: FocusSession = { ...session, id, userId: user.uid };
      addSession(newSession);
      setStreak(calculateStreak([newSession, ...sessions]));
      toast.success('Session saved! 🌿');
    } catch (err) {
      console.error('Failed to save session:', err);
      toast.error('Failed to save session');
    }
  };

  // Metrics derived from sessions
  const todaySessions = sessions.filter(s => {
    const d = new Date(s.startTime);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const todayMinutes = todaySessions.reduce((a, b) => a + b.duration, 0);
  const totalMinutes = sessions.reduce((a, b) => a + b.duration, 0);
  const completionRate = sessions.length
    ? Math.round((sessions.filter(s => s.completed).length / sessions.length) * 100)
    : 0;

  return {
    sessions,
    loading,
    streak,
    saveSession,
    fetchSessions,
    todayMinutes,
    totalMinutes,
    completionRate,
    totalSessions: sessions.length,
  };
}
