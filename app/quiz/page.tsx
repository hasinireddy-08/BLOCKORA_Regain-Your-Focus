// app/quiz/page.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { saveQuizResponse } from '@/lib/firestore';
import { useAppStore } from '@/contexts/store';
import toast from 'react-hot-toast';

const QUESTIONS = [
  { id: 'mood',    label: "How's your overall mood today?",       min: 'Very Low',    max: 'Excellent' },
  { id: 'stress',  label: "What's your stress level right now?",  min: 'Very Calm',   max: 'Very Stressed' },
  { id: 'sleep',   label: "How well did you sleep last night?",   min: 'Terrible',    max: 'Amazing' },
  { id: 'focus',   label: "How focused do you feel today?",       min: 'Scattered',   max: 'Laser Sharp' },
  { id: 'craving', label: "How strong is your phone screen craving?", min: 'None at all', max: 'Overwhelming' },
] as const;

const EMOJIS = ['😔', '😕', '😐', '🙂', '😊'];

type Answers = Record<string, number>;

function QuestionStep({
  question,
  value,
  onChange,
  onNext,
  step,
  total,
}: {
  question: typeof QUESTIONS[number];
  value: number;
  onChange: (v: number) => void;
  onNext: () => void;
  step: number;
  total: number;
}) {
  const progress = (step / total) * 100;

  return (
    <motion.div
      key={step}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3 }}
      className="max-w-lg mx-auto"
    >
      {/* Progress bar */}
      <div className="h-1 bg-sage-100 rounded-full mb-12 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sage-300 to-lavender-300 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
        Question {step + 1} of {total}
      </p>

      <h2 className="font-serif text-3xl leading-snug mb-10">
        {question.label}
      </h2>

      {/* Emoji indicator */}
      <div className="text-5xl text-center mb-8 transition-all duration-200">
        {EMOJIS[value - 1]}
      </div>

      {/* Slider */}
      <div className="relative mb-3">
        <div className="h-1.5 bg-sage-100 rounded-full">
          <div
            className="h-full bg-gradient-to-r from-sage-300 to-sage-500 rounded-full transition-all duration-200"
            style={{ width: `${((value - 1) / 4) * 100}%` }}
          />
        </div>
        <input
          type="range" min="1" max="5" step="1"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-8 -top-3"
          style={{ WebkitAppearance: 'none' }}
        />
        {/* Visual thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-2 border-sage-400 shadow-md transition-all duration-200 pointer-events-none"
          style={{ left: `calc(${((value - 1) / 4) * 100}% - 10px)` }}
        />
      </div>

      <div className="flex justify-between text-xs text-gray-400 mb-10">
        <span>{question.min}</span>
        <span>{question.max}</span>
      </div>

      <button className="btn-primary w-full justify-center" onClick={onNext}>
        {step < total - 1 ? 'Next →' : 'See results'}
      </button>
    </motion.div>
  );
}

function ResultsScreen({ answers, onRetake }: { answers: Answers; onRetake: () => void }) {
  const mood = answers.mood ?? 3;
  const stress = answers.stress ?? 3;
  const sleep = answers.sleep ?? 3;
  const focus = answers.focus ?? 3;
  const craving = answers.craving ?? 3;

  const results = [
    { label: 'Mood', value: mood, icon: EMOJIS[mood - 1] },
    { label: 'Stress', value: 6 - stress, icon: stress <= 2 ? '😌' : stress <= 3 ? '😐' : '😰' },
    { label: 'Sleep', value: sleep, icon: sleep >= 4 ? '😴' : '🥱' },
    { label: 'Focus', value: focus, icon: focus >= 4 ? '🎯' : '🌀' },
  ];

  const insight = craving >= 4
    ? 'High screen craving detected. A 15-minute focus session can reset the impulse cycle significantly.'
    : stress >= 4
    ? 'Stress is elevated today. Shorter, more frequent sessions may serve you better than marathon focus blocks.'
    : sleep <= 2
    ? 'Poor sleep is linked to higher screen cravings and lower focus. Consider a wind-down routine tonight.'
    : `You're in a solid state today. A ${focus >= 4 ? '25–45' : '15–25'}-minute focus session would serve you well.`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-lg mx-auto"
    >
      <div className="text-center mb-10">
        <div className="text-5xl mb-4">🌸</div>
        <h2 className="font-serif text-3xl mb-2">Your wellbeing snapshot</h2>
        <p className="text-gray-500 text-sm">Based on your responses today</p>
      </div>

      <div className="glass p-6 mb-4">
        {results.map(r => (
          <div key={r.label} className="flex items-center py-3 border-b border-sage-50 last:border-0 gap-3">
            <span className="text-xl w-8">{r.icon}</span>
            <span className="flex-1 text-sm font-medium">{r.label}</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    i <= r.value ? 'bg-sage-400' : 'bg-sage-100'
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 p-5 rounded-2xl mb-8"
        style={{ background: 'rgba(122,158,126,0.06)', border: '1px solid rgba(122,158,126,0.12)' }}>
        <span className="text-xl flex-shrink-0">💡</span>
        <p className="text-sm text-gray-600 leading-relaxed">{insight}</p>
      </div>

      <button className="btn-primary w-full justify-center" onClick={onRetake}>
        Retake next week
      </button>
    </motion.div>
  );
}

export default function QuizPage() {
  const { user } = useAuth();
  const { addQuizResponse } = useAppStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ mood: 3, stress: 3, sleep: 3, focus: 3, craving: 3 });
  const [done, setDone] = useState(false);

  const currentQ = QUESTIONS[step];

  const handleNext = async () => {
    if (step < QUESTIONS.length - 1) {
      setStep(s => s + 1);
    } else {
      // Save to Firestore
      try {
        if (user) {
          const id = await saveQuizResponse(user.uid, {
            mood: answers.mood,
            stress: answers.stress,
            sleep: answers.sleep,
            focus: answers.focus,
            craving: answers.craving,
          });
          addQuizResponse({ id, userId: user.uid, ...answers as any });
        }
      } catch (err) {
        console.error('Failed to save quiz:', err);
      }
      toast.success('Check-in saved! 🌿');
      setDone(true);
    }
  };

  const retake = () => {
    setStep(0);
    setAnswers({ mood: 3, stress: 3, sleep: 3, focus: 3, craving: 3 });
    setDone(false);
  };

  return (
    <AppShell>
      <h1 className="font-serif text-3xl mb-2">Weekly Check-in</h1>
      <p className="text-gray-500 mb-10">How are you feeling today?</p>

      <AnimatePresence mode="wait">
        {done ? (
          <ResultsScreen key="results" answers={answers} onRetake={retake} />
        ) : (
          <QuestionStep
            key={step}
            question={currentQ}
            value={answers[currentQ.id] ?? 3}
            onChange={v => setAnswers(prev => ({ ...prev, [currentQ.id]: v }))}
            onNext={handleNext}
            step={step}
            total={QUESTIONS.length}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}
