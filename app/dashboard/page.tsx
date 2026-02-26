// app/dashboard/page.tsx
'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { useSessions } from '@/hooks/useSessions';

const QUOTES = [
  { text: 'The quieter you become, the more you are able to hear.', author: 'Rumi' },
  { text: 'Almost everything will work again if you unplug it for a few minutes.', author: 'Anne Lamott' },
  { text: 'Your mind will answer most questions if you learn to relax and wait.', author: 'William S. Burroughs' },
  { text: 'Silence is a source of great strength.', author: 'Lao Tzu' },
  { text: 'The present moment is the only moment available to us.', author: 'Thich Nhat Hanh' },
];

const WEEKLY_MOCK = [
  { day: 'Mon', focus: 45 }, { day: 'Tue', focus: 30 },
  { day: 'Wed', focus: 60 }, { day: 'Thu', focus: 75 },
  { day: 'Fri', focus: 50 }, { day: 'Sat', focus: 90 },
  { day: 'Sun', focus: 65 },
];

function ProgressRing({ progress }: { progress: number }) {
  const r = 52;
  const circ = r * 2 * Math.PI;
  const offset = circ - (progress / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="130" height="130" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(122,158,126,0.12)" strokeWidth="8" />
        <circle cx="65" cy="65" r={r} fill="none" stroke="#7a9e7e" strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
      </svg>
      <div className="absolute text-center">
        <span className="block font-serif text-3xl text-sage-700 leading-none">{progress}%</span>
        <span className="text-xs text-gray-400">today</span>
      </div>
    </div>
  );
}

function MiniBarChart({ data }: { data: typeof WEEKLY_MOCK }) {
  const max = Math.max(...data.map(d => d.focus));
  return (
    <div>
      <div className="flex items-end gap-1.5 h-24">
        {data.map((d, i) => (
          <div key={d.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div
              className="w-full rounded-t-md"
              style={{
                height: `${(d.focus / max) * 88}px`,
                background: `rgba(122,158,126,${0.3 + (i / data.length) * 0.6})`,
                transition: `height 0.8s cubic-bezier(0.4,0,0.2,1) ${i * 0.05}s`,
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 mt-1.5">
        {data.map(d => (
          <div key={d.day} className="flex-1 text-center text-xs text-gray-400">{d.day}</div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { sessions, streak, todayMinutes, totalSessions, loading } = useSessions();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = user?.displayName?.split(' ')[0] || 'there';

  const dailyGoal = 60;
  const todayProgress = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));

  const quote = useMemo(() => QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length], []);

  const stats = [
    { num: `${streak}🔥`, label: 'Day Streak' },
    { num: `${todayMinutes}m`, label: "Today's Focus" },
    { num: totalSessions.toString(), label: 'Total Sessions' },
    { num: '87', label: 'Wellness Score' },
  ];

  return (
    <AppShell>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl mb-1">{greeting}, {name} 👋</h1>
          <p className="text-sm text-gray-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link href="/focus" className="btn-primary text-sm px-5 py-2.5">
          + Focus
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="glass p-5 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            {loading ? (
              <>
                <div className="skeleton h-8 w-16 mx-auto mb-2" />
                <div className="skeleton h-3 w-20 mx-auto" />
              </>
            ) : (
              <>
                <div className="font-serif text-3xl text-sage-700 leading-none mb-1">{s.num}</div>
                <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">{s.label}</div>
              </>
            )}
          </motion.div>
        ))}
      </div>

      {/* Progress + Chart */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <motion.div
          className="glass p-6 flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <ProgressRing progress={todayProgress} />
          <p className="text-xs text-gray-400 mt-3 text-center">
            {todayMinutes}m of {dailyGoal}m daily goal
          </p>
        </motion.div>

        <motion.div
          className="glass p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <p className="text-sm font-semibold text-gray-700 mb-4">This Week</p>
          <MiniBarChart data={WEEKLY_MOCK} />
          <p className="text-xs text-gray-400 mt-3">Focus minutes per day</p>
        </motion.div>
      </div>

      {/* Quote */}
      <motion.div
        className="p-6 rounded-2xl text-center mb-5"
        style={{ background: 'linear-gradient(135deg, rgba(184,169,212,0.12), rgba(154,184,216,0.1))', border: '1px solid rgba(184,169,212,0.2)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p className="font-serif italic text-lg text-gray-700 leading-relaxed mb-2">"{quote.text}"</p>
        <p className="text-xs text-gray-400">— {quote.author}</p>
      </motion.div>

      {/* Recent sessions */}
      {sessions.length > 0 ? (
        <motion.div className="glass p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
          <p className="font-semibold text-gray-700 mb-4">Recent Sessions</p>
          <div className="space-y-3">
            {sessions.slice(0, 4).map((s, i) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-sage-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-sage-400" />
                  <div>
                    <p className="text-sm font-medium">{s.duration} minute session</p>
                    <p className="text-xs text-gray-400">
                      {new Date(s.startTime).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <span className="text-sage-500 text-sm">✓</span>
              </div>
            ))}
          </div>
        </motion.div>
      ) : !loading && (
        <div className="glass p-10 text-center">
          <div className="text-5xl mb-4">🌱</div>
          <h3 className="font-serif text-xl mb-2">Ready to begin?</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-6">
            Start your first focus session to begin building mindful digital habits.
          </p>
          <Link href="/focus" className="btn-primary">Start your first session</Link>
        </div>
      )}
    </AppShell>
  );
}
