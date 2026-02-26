// app/page.tsx
// Public landing page — shown to unauthenticated visitors.

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

const features = [
  { icon: '⏱', color: 'bg-sage-100', title: 'Focus Sessions', desc: 'Custom-duration focus blocks that simulate app restriction while keeping calls available.' },
  { icon: '🌙', color: 'bg-lavender-100', title: 'Mood Tracking', desc: 'Weekly wellbeing quizzes that reveal patterns between screen time and mental health.' },
  { icon: '📊', color: 'bg-blue-50', title: 'Behavioral Insights', desc: 'Rule-based analytics show your progress and what actually improves your focus.' },
  { icon: '🔥', color: 'bg-amber-50', title: 'Streak System', desc: 'Daily consistency tracking with positive reinforcement to build lasting habits.' },
  { icon: '🌿', color: 'bg-sage-100', title: 'Breathing Guide', desc: 'Built-in breathing exercises and ambient calm during focus sessions.' },
  { icon: '🔒', color: 'bg-lavender-100', title: 'Privacy First', desc: 'All data stored in your own Firestore. Zero ads, zero tracking, zero compromise.' },
];

const testimonials = [
  { text: "I've tried every app blocker out there. Blockora is different — it's encouraging, not punishing. I'm down from 7 hours of screen time to under 3.", author: 'Priya M., Designer', stars: 5 },
  { text: 'The mood correlation charts blew my mind. I never connected poor sleep to phone use until Blockora showed me the data.', author: 'Jake R., Engineer', stars: 5 },
  { text: 'The breathing animation during sessions is so calming. I actually look forward to focus time now.', author: 'Aisha K., Therapist', stars: 5 },
  { text: 'Simple, beautiful, effective. This is what digital wellbeing should feel like.', author: 'Tom L., Founder', stars: 5 },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <div className="app-bg min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-cream/85 backdrop-blur-xl border-b border-sage-100">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-sage-400" />
            <span className="font-serif text-xl text-sage-700">Blockora</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/auth/login" className="btn-secondary px-4 py-2 text-sm">
              Sign in
            </Link>
            <Link href="/auth/signup" className="btn-primary px-4 py-2 text-sm">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        {/* Hero */}
        <motion.div
          className="text-center mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage-100 text-sage-700 text-sm font-medium mb-8">
            <span>🌿</span> Your focus. Your peace. Your choice.
          </div>
          <h1 className="font-serif text-5xl md:text-7xl leading-tight mb-6 tracking-tight">
            Take back your<br />
            <em className="text-sage-400 not-italic">attention</em>
          </h1>
          <p className="text-xl text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed font-light">
            Blockora helps you build intentional digital habits through mindful focus sessions,
            mood tracking, and gentle behavioral insights.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/auth/signup" className="btn-primary text-base px-8 py-4">
              Begin your journey →
            </Link>
            <Link href="/auth/login" className="btn-secondary text-base px-8 py-4">
              Sign in
            </Link>
          </div>
        </motion.div>

        {/* Problem statement */}
        <motion.div
          className="glass p-10 text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">The problem</div>
          <h2 className="font-serif text-2xl md:text-3xl mb-4">
            The average person checks their phone{' '}
            <span className="text-sage-400">96 times</span> per day
          </h2>
          <p className="text-gray-500 text-base leading-relaxed max-w-lg mx-auto">
            That&apos;s once every 10 minutes. Constant interruptions fragment your attention,
            raise cortisol, and steal hours from what actually matters.
          </p>
        </motion.div>

        {/* Features */}
        <motion.h2
          className="font-serif text-3xl text-center mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Everything you need to{' '}
          <em className="text-sage-400">reconnect</em> with yourself
        </motion.h2>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {features.map((f) => (
            <motion.div key={f.title} variants={item} className="glass p-7">
              <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center text-2xl mb-4`}>
                {f.icon}
              </div>
              <h3 className="font-serif text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Testimonials */}
        <motion.h2
          className="font-serif text-3xl text-center mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Real people. Real <em className="text-sage-400">results</em>.
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              className="glass p-6"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="text-amber-400 text-sm mb-3">{'★'.repeat(t.stars)}</div>
              <p className="text-gray-600 text-sm leading-relaxed italic mb-4">"{t.text}"</p>
              <p className="text-xs font-semibold text-gray-800">— {t.author}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          className="glass p-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-3xl mb-3">Ready to reclaim your focus?</h2>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto">
            Join thousands building healthier digital habits. Free forever.
          </p>
          <Link href="/auth/signup" className="btn-primary text-base px-10 py-4">
            Start for free →
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
