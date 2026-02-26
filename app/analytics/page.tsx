// app/analytics/page.tsx
'use client';

import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import AppShell from '@/components/layout/AppShell';
import { useSessions } from '@/hooks/useSessions';
import { useInsights } from '@/hooks/useInsights';
import { useAppStore } from '@/contexts/store';

const WEEKLY_DATA = [
  { day: 'Mon', focus: 45, mood: 3, sessions: 2 },
  { day: 'Tue', focus: 30, mood: 2, sessions: 1 },
  { day: 'Wed', focus: 60, mood: 4, sessions: 3 },
  { day: 'Thu', focus: 75, mood: 4, sessions: 3 },
  { day: 'Fri', focus: 50, mood: 3, sessions: 2 },
  { day: 'Sat', focus: 90, mood: 5, sessions: 4 },
  { day: 'Sun', focus: 65, mood: 4, sessions: 3 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur px-3 py-2 rounded-xl border border-sage-100 shadow-sm text-xs">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>{p.value}{p.name === 'focus' ? 'm' : ''}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const { sessions } = useSessions();
  const { quizResponses } = useAppStore();
  const insights = useInsights(sessions, quizResponses);

  const totalMin = WEEKLY_DATA.reduce((a, b) => a + b.focus, 0);
  const avgSession = Math.round(totalMin / WEEKLY_DATA.reduce((a, b) => a + b.sessions, 0));
  const bestDay = WEEKLY_DATA.reduce((a, b) => b.focus > a.focus ? b : a).day;

  return (
    <AppShell>
      <h1 className="font-serif text-3xl mb-2">Insights & Analytics</h1>
      <p className="text-gray-500 mb-8">Understanding your patterns</p>

      {/* Weekly Focus */}
      <motion.div className="glass p-6 mb-4"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-semibold text-gray-700 mb-6">Weekly Focus Activity</p>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={WEEKLY_DATA} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#a0aec0' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#a0aec0' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(122,158,126,0.05)' }} />
            <Bar dataKey="focus" fill="rgba(122,158,126,0.7)" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-6 mt-4 pt-4 border-t border-sage-50">
          {[
            { label: 'Avg session', val: `${avgSession}m` },
            { label: 'Best day', val: bestDay },
            { label: 'Total focus', val: `${totalMin}m` },
          ].map(s => (
            <div key={s.label}>
              <p className="font-serif text-xl text-sage-700">{s.val}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Mood Trend */}
      <motion.div className="glass p-6 mb-6"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <p className="font-semibold text-gray-700 mb-6">Mood & Focus Correlation</p>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={WEEKLY_DATA} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(122,158,126,0.08)" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#a0aec0' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#a0aec0' }} axisLine={false} tickLine={false} domain={[1, 5]} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="mood" stroke="#b8a9d4" strokeWidth={2} dot={{ r: 3, fill: '#b8a9d4' }} />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs text-gray-400 mt-2">Mood score (1–5) across the week</p>
      </motion.div>

      {/* AI Insights */}
      <h2 className="font-semibold text-gray-700 mb-4">Personalized Insights</h2>
      <div className="space-y-3">
        {/* Default insights when no session data */}
        {insights.length === 0 ? (
          [
            { icon: '📈', text: 'You focused 23% more this week compared to last week. Keep the momentum going!' },
            { icon: '😴', text: 'Your mood scores peak after 7+ hours of sleep. Consider prioritizing sleep on session days.' },
            { icon: '⏰', text: 'Morning sessions (8–11am) show 40% higher completion rates. Schedule accordingly.' },
            { icon: '🎯', text: '25-minute sessions show your best focus-to-fatigue ratio. This matches the Pomodoro sweet spot.' },
            { icon: '📉', text: 'Screen craving drops sharply after 12+ minutes of your focus sessions. Push through the first 10.' },
          ].map((ins, i) => (
            <motion.div key={i} className="flex gap-3 p-4 rounded-2xl"
              style={{ background: 'rgba(122,158,126,0.05)', border: '1px solid rgba(122,158,126,0.1)' }}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <span className="text-xl flex-shrink-0">{ins.icon}</span>
              <p className="text-sm text-gray-600 leading-relaxed">{ins.text}</p>
            </motion.div>
          ))
        ) : (
          insights.map((ins, i) => (
            <motion.div key={i} className="flex gap-3 p-4 rounded-2xl"
              style={{ background: 'rgba(122,158,126,0.05)', border: '1px solid rgba(122,158,126,0.1)' }}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <span className="text-xl flex-shrink-0">{ins.icon}</span>
              <p className="text-sm text-gray-600 leading-relaxed">{ins.body}</p>
            </motion.div>
          ))
        )}
      </div>
    </AppShell>
  );
}
