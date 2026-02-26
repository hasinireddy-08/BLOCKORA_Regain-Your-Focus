// types/index.ts
// Shared TypeScript types for the entire application.

import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  id: string;
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  streak: number;
  totalSessions: number;
  totalMinutes: number;
  createdAt: Timestamp;
  lastSessionAt?: Timestamp;
}

export interface FocusSession {
  id: string;
  userId: string;
  duration: number;        // minutes
  startTime: string;       // ISO string
  endTime: string;         // ISO string
  completed: boolean;      // false if ended early
  mood?: number;           // 1-5 post-session mood (optional)
  notes?: string;
  createdAt?: Timestamp;
}

export interface QuizResponse {
  id: string;
  userId: string;
  mood: number;            // 1-5
  stress: number;          // 1-5
  sleep: number;           // 1-5
  focus: number;           // 1-5
  craving: number;         // 1-5 (screen craving)
  createdAt?: Timestamp;
}

export interface UserSettings {
  notifications: boolean;
  weeklyReport: boolean;
  motivationalQuotes: boolean;
  darkMode: boolean;
  soundEffects: boolean;
  defaultSessionDuration: number;  // minutes
  dailyGoalMinutes: number;
}

export interface Insight {
  icon: string;
  title: string;
  body: string;
  type: 'positive' | 'neutral' | 'warning';
}

export const DEFAULT_SETTINGS: UserSettings = {
  notifications: true,
  weeklyReport: true,
  motivationalQuotes: true,
  darkMode: false,
  soundEffects: false,
  defaultSessionDuration: 25,
  dailyGoalMinutes: 60,
};
