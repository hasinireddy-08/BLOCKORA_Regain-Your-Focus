
'use client';

// hooks/useLives.ts
// Manages the 7-lives system for early session endings.
// Lives are stored in Firestore and refresh every 3 months.

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

const MAX_LIVES = 7;
const REFRESH_MONTHS = 3;

interface LivesData {
  lives: number;
  lastRefreshed: string; // ISO date string
}

export function useLives() {
  const { user } = useAuth();
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Check if 3 months have passed since last refresh
  const shouldRefresh = (lastRefreshedISO: string): boolean => {
    if (!lastRefreshedISO) return true;
    const last = new Date(lastRefreshedISO);
    const now = new Date();
    const monthsDiff =
      (now.getFullYear() - last.getFullYear()) * 12 +
      (now.getMonth() - last.getMonth());
    return monthsDiff >= REFRESH_MONTHS;
  };

  // Calculate when lives will next refresh
  const getNextRefreshDate = (lastRefreshedISO: string): string => {
    if (!lastRefreshedISO) return '';
    const last = new Date(lastRefreshedISO);
    last.setMonth(last.getMonth() + REFRESH_MONTHS);
    return last.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  // Load lives from Firestore
  const loadLives = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const ref = doc(db, 'lives', user.uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        // First time — create with full lives
        const data: LivesData = {
          lives: MAX_LIVES,
          lastRefreshed: new Date().toISOString(),
        };
        await setDoc(ref, data);
        setLives(MAX_LIVES);
        setLastRefreshed(data.lastRefreshed);
      } else {
        const data = snap.data() as LivesData;

        // Auto-refresh if 3 months have passed
        if (shouldRefresh(data.lastRefreshed)) {
          const refreshed: LivesData = {
            lives: MAX_LIVES,
            lastRefreshed: new Date().toISOString(),
          };
          await setDoc(ref, refreshed);
          setLives(MAX_LIVES);
          setLastRefreshed(refreshed.lastRefreshed);
        } else {
          setLives(data.lives);
          setLastRefreshed(data.lastRefreshed);
        }
      }
    } catch (err) {
      console.error('Failed to load lives:', err);
      // Fallback to localStorage if Firestore fails
      try {
        const saved = localStorage.getItem(`blockora-lives-${user.uid}`);
        if (saved) {
          const data: LivesData = JSON.parse(saved);
          if (shouldRefresh(data.lastRefreshed)) {
            setLives(MAX_LIVES);
          } else {
            setLives(data.lives);
            setLastRefreshed(data.lastRefreshed);
          }
        }
      } catch {}
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadLives();
  }, [loadLives]);

  // Deduct one life (called when user ends session early)
  const deductLife = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    if (lives <= 0) return false; // No lives left

    const newLives = lives - 1;
    setLives(newLives);

    try {
      const ref = doc(db, 'lives', user.uid);
      await updateDoc(ref, { lives: newLives });
      // Also save to localStorage as backup
      localStorage.setItem(
        `blockora-lives-${user.uid}`,
        JSON.stringify({ lives: newLives, lastRefreshed })
      );
    } catch (err) {
      console.error('Failed to update lives:', err);
    }

    return true;
  }, [user, lives, lastRefreshed]);

  const hasLives = lives > 0;
  const nextRefreshDate = getNextRefreshDate(lastRefreshed);

  return {
    lives,
    maxLives: MAX_LIVES,
    hasLives,
    loading,
    deductLife,
    nextRefreshDate,
    refreshMonths: REFRESH_MONTHS,
  };
}





















