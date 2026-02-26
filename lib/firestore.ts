// lib/firestore.ts
// All Firestore read/write operations live here.
// This keeps components clean and makes testing easier.

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { FocusSession, QuizResponse, UserSettings, UserProfile } from '@/types';

// ─── Collections ──────────────────────────────────────────────────────────────

const COLLECTIONS = {
  users: 'users',
  focusSessions: 'focusSessions',
  quizResponses: 'quizResponses',
  analytics: 'analytics',
  notifications: 'notifications',
  settings: 'settings',
} as const;

// ─── User Profile ─────────────────────────────────────────────────────────────

export async function createUserProfile(uid: string, data: Partial<UserProfile>) {
  await setDoc(doc(db, COLLECTIONS.users, uid), {
    ...data,
    createdAt: serverTimestamp(),
    streak: 0,
    totalSessions: 0,
    totalMinutes: 0,
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.users, uid));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as UserProfile) : null;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  await updateDoc(doc(db, COLLECTIONS.users, uid), data);
}

// ─── Focus Sessions ───────────────────────────────────────────────────────────

export async function createFocusSession(
  uid: string,
  session: Omit<FocusSession, 'id' | 'userId' | 'createdAt'>
) {
  const ref = await addDoc(collection(db, COLLECTIONS.focusSessions), {
    ...session,
    userId: uid,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getUserSessions(uid: string, limitCount = 50): Promise<FocusSession[]> {
  const q = query(
    collection(db, COLLECTIONS.focusSessions),
    where('userId', '==', uid),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as FocusSession));
}

export async function getSessionsThisWeek(uid: string): Promise<FocusSession[]> {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const q = query(
    collection(db, COLLECTIONS.focusSessions),
    where('userId', '==', uid),
    where('createdAt', '>=', Timestamp.fromDate(weekAgo))
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as FocusSession));
}

// ─── Quiz Responses ───────────────────────────────────────────────────────────

export async function saveQuizResponse(
  uid: string,
  responses: Omit<QuizResponse, 'id' | 'userId' | 'createdAt'>
) {
  const ref = await addDoc(collection(db, COLLECTIONS.quizResponses), {
    ...responses,
    userId: uid,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getUserQuizResponses(uid: string): Promise<QuizResponse[]> {
  const q = query(
    collection(db, COLLECTIONS.quizResponses),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as QuizResponse));
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export async function getUserSettings(uid: string): Promise<UserSettings | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.settings, uid));
  return snap.exists() ? (snap.data() as UserSettings) : null;
}

export async function saveUserSettings(uid: string, settings: Partial<UserSettings>) {
  await setDoc(doc(db, COLLECTIONS.settings, uid), settings, { merge: true });
}

// ─── Streak Logic ─────────────────────────────────────────────────────────────

/**
 * Calculate current streak based on sessions.
 * A streak is maintained if the user had at least one session on each consecutive day.
 */
export function calculateStreak(sessions: FocusSession[]): number {
  if (!sessions.length) return 0;

  const days = new Set(
    sessions.map(s => {
      const d = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.startTime);
      return d.toDateString();
    })
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(d.toDateString())) {
      streak++;
    } else if (i > 0) {
      break; // Gap found — streak ends
    }
  }

  return streak;
}
