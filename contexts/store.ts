// contexts/store.ts
// Zustand store for client-side app state (sessions, settings, UI state).
// Firebase data is synced into this store via hooks.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FocusSession, UserSettings, QuizResponse } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';

interface AppState {
  // Sessions
  sessions: FocusSession[];
  setSessions: (sessions: FocusSession[]) => void;
  addSession: (session: FocusSession) => void;

  // Settings
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => void;

  // Quiz responses (cached)
  quizResponses: QuizResponse[];
  setQuizResponses: (responses: QuizResponse[]) => void;
  addQuizResponse: (response: QuizResponse) => void;

  // UI
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sessions: [],
      setSessions: (sessions) => set({ sessions }),
      addSession: (session) =>
        set((state) => ({ sessions: [session, ...state.sessions] })),

      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      quizResponses: [],
      setQuizResponses: (quizResponses) => set({ quizResponses }),
      addQuizResponse: (response) =>
        set((state) => ({ quizResponses: [response, ...state.quizResponses] })),

      activeSessionId: null,
      setActiveSessionId: (id) => set({ activeSessionId: id }),
    }),
    {
      name: 'blockora-store',
      // Only persist settings — sessions come from Firestore
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);
