'use client';

// app/focus/page.tsx
// Focus session with:
// - 7 lives system (deducted on early exit)
// - Fullscreen lock (forces browser fullscreen during session)
// - Tab switch detection (warns + deducts life if user leaves tab)
// - Lives refresh every 3 months

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { useTimer } from '@/hooks/useTimer';
import { useSessions } from '@/hooks/useSessions';
import { useLives } from '@/hooks/useLives';
import toast from 'react-hot-toast';

const DURATIONS = [5, 10, 15, 25, 30, 45, 60];

const SESSION_QUOTES = [
  { text: 'The quieter you become, the more you are able to hear.', author: 'Rumi' },
  { text: 'Silence is not empty. It is full of answers.', author: 'Unknown' },
  { text: 'Breathe. You are exactly where you need to be.', author: 'Unknown' },
  { text: 'This moment is all there is.', author: 'Rumi' },
  { text: 'Focus is the art of knowing what to ignore.', author: 'Unknown' },
];

// ── Lives Display Component ───────────────────────────────────────────────────
function LivesDisplay({ lives, max }: { lives: number; max: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: max }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: i * 0.05 }}
          className={`text-lg transition-all duration-300 ${
            i < lives ? 'opacity-100' : 'opacity-20 grayscale'
          }`}
        >
          ❤️
        </motion.span>
      ))}
    </div>
  );
}

// ── No Lives Warning ──────────────────────────────────────────────────────────
function NoLivesScreen({ nextRefreshDate }: { nextRefreshDate: string }) {
  return (
    <AppShell>
      <motion.div
        className="flex flex-col items-center justify-center min-h-[70vh] text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-6xl mb-6">💔</div>
        <h2 className="font-serif text-3xl mb-3">No lives remaining</h2>
        <p className="text-gray-500 max-w-sm leading-relaxed mb-4">
          You've used all 7 early-exit lives. This keeps you accountable to your focus commitments.
        </p>
        <div className="glass p-5 mb-6 text-sm text-gray-600 max-w-xs">
          <p className="font-semibold text-gray-800 mb-1">Lives refresh on</p>
          <p className="text-sage-700 font-semibold text-lg">{nextRefreshDate}</p>
          <p className="text-xs text-gray-400 mt-2">Lives reset every 3 months</p>
        </div>
        <p className="text-sm text-gray-400 max-w-xs">
          You can still start sessions — but you must complete them fully once started.
        </p>
      </motion.div>
    </AppShell>
  );
}

// ── Confirm End Dialog ────────────────────────────────────────────────────────
function ConfirmEndDialog({
  lives,
  onConfirm,
  onCancel,
}: {
  lives: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <motion.div
        className="bg-white dark:bg-gray-900 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="text-5xl mb-4">⚠️</div>
        <h3 className="font-serif text-2xl mb-2">End session early?</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-5">
          Ending early will cost you <strong>1 life</strong>. You have{' '}
          <strong>{lives} {lives === 1 ? 'life' : 'lives'}</strong> remaining.
          Lives refresh every 3 months.
        </p>

        {/* Lives remaining */}
        <div className="flex justify-center mb-6">
          <LivesDisplay lives={lives} max={7} />
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl border border-sage-200 text-gray-700 font-medium text-sm hover:bg-sage-50 transition-all"
          >
            Keep focusing
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-medium text-sm hover:bg-red-600 transition-all"
          >
            End (−1 ❤️)
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Tab Switch Warning ────────────────────────────────────────────────────────
function TabWarningOverlay({ onDismiss, livesLeft }: { onDismiss: () => void; livesLeft: number }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
      <motion.div
        className="bg-white dark:bg-gray-900 rounded-3xl p-8 max-w-sm w-full text-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400 }}
      >
        <div className="text-5xl mb-4">🚨</div>
        <h3 className="font-serif text-2xl text-red-500 mb-2">Focus broken!</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">
          You left the focus session tab. A life was deducted as a penalty.
        </p>
        <div className="flex justify-center mb-5">
          <LivesDisplay lives={livesLeft} max={7} />
        </div>
        <p className="text-xs text-gray-400 mb-5">
          {livesLeft} {livesLeft === 1 ? 'life' : 'lives'} remaining
        </p>
        <button
          onClick={onDismiss}
          className="w-full py-3 rounded-2xl bg-sage-400 text-white font-medium hover:bg-sage-500 transition-all"
        >
          Return to focus 🌿
        </button>
      </motion.div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function FocusPage() {
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [celebrating, setCelebrating] = useState(false);
  const [completedMinutes, setCompletedMinutes] = useState(0);
  const [showConfirmEnd, setShowConfirmEnd] = useState(false);
  const [showTabWarning, setShowTabWarning] = useState(false);
  const { saveSession } = useSessions();
  const { lives, maxLives, hasLives, loading, deductLife, nextRefreshDate } = useLives();

  const quoteIndex = Math.floor(Date.now() / (1000 * 60 * 5)) % SESSION_QUOTES.length;
  const sessionQuote = SESSION_QUOTES[quoteIndex];

  const handleComplete = useCallback(async (elapsed: number, completed: boolean) => {
    const now = new Date();
    const start = new Date(now.getTime() - elapsed * 1000);
    await saveSession({
      duration: Math.floor(elapsed / 60),
      startTime: start.toISOString(),
      endTime: now.toISOString(),
      completed,
    });
    setCompletedMinutes(Math.floor(elapsed / 60));
    setCelebrating(true);
    // Exit fullscreen when session ends
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [saveSession]);

  const timer = useTimer({
    duration: selectedDuration * 60,
    onComplete: () => handleComplete(selectedDuration * 60, true),
  });

  // ── Fullscreen Management ─────────────────────────────────────────────────
  const enterFullscreen = useCallback(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {
        // Fullscreen denied — that's okay, tab detection still works
        toast('Fullscreen blocked by browser. Stay focused! 🌿', { icon: '📵' });
      });
    }
  }, []);

  // Detect fullscreen exit (user pressed Escape) — deduct a life
  useEffect(() => {
    if (!timer.hasStarted || celebrating) return;

    const handleFullscreenChange = async () => {
      if (!document.fullscreenElement && timer.isRunning) {
        // User escaped fullscreen during an active session
        const success = await deductLife();
        if (success) {
          setShowTabWarning(true);
          timer.pause();
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [timer.hasStarted, timer.isRunning, celebrating, deductLife]);

  // ── Tab Visibility Detection ──────────────────────────────────────────────
  useEffect(() => {
    if (!timer.hasStarted || celebrating) return;

    const handleVisibilityChange = async () => {
      if (document.hidden && timer.isRunning) {
        // User switched tabs or minimized window
        const success = await deductLife();
        if (success) {
          timer.pause();
          // Show warning when they come back
          // We use a small delay so the page is visible again
          setTimeout(() => setShowTabWarning(true), 300);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [timer.hasStarted, timer.isRunning, celebrating, deductLife]);

  // ── Start session with fullscreen ─────────────────────────────────────────
  const handleStart = () => {
    timer.start();
    enterFullscreen();
    toast('Session started. Stay focused! 🌿', { icon: '⏱' });
  };

  // ── End early flow ────────────────────────────────────────────────────────
  const requestEndEarly = () => {
    if (!hasLives) {
      toast.error('No lives remaining! You must complete this session.');
      return;
    }
    timer.pause();
    setShowConfirmEnd(true);
  };

  const confirmEndEarly = async () => {
    setShowConfirmEnd(false);
    await deductLife();
    await handleComplete(timer.elapsedSeconds, false);
    timer.reset();
  };

  const cancelEndEarly = () => {
    setShowConfirmEnd(false);
    timer.start(); // Resume
  };

  const dismissTabWarning = () => {
    setShowTabWarning(false);
    // Re-enter fullscreen and resume
    enterFullscreen();
    timer.start();
  };

  // ── No lives left — can start but can't end early ────────────────────────

  // ── Celebration Screen ────────────────────────────────────────────────────
  if (celebrating) {
    return (
      <AppShell>
        <motion.div
          className="flex flex-col items-center justify-center min-h-[70vh] text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-6xl mb-6 animate-bounce-soft">🎉</div>
          <h2 className="font-serif text-4xl text-sage-700 mb-3">Well done!</h2>
          <p className="text-gray-500 text-lg max-w-sm mb-8 leading-relaxed">
            You completed a <strong>{completedMinutes} minute</strong> focus session.
          </p>
          <div className="glass p-6 mb-4 w-full max-w-xs">
            {[
              { label: 'Duration', value: `${completedMinutes}m` },
              { label: 'Mood boost (est.)', value: '+12%' },
              { label: 'Streak contribution', value: '+1 day' },
              { label: 'Lives remaining', value: `${lives} / ${maxLives}` },
            ].map(s => (
              <div key={s.label} className="flex justify-between py-2.5 border-b border-sage-50 last:border-0">
                <span className="text-sm text-gray-500">{s.label}</span>
                <span className="text-sm font-semibold text-sage-700">{s.value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center mb-6">
            <LivesDisplay lives={lives} max={maxLives} />
          </div>
          <button
            className="btn-primary"
            onClick={() => { setCelebrating(false); timer.reset(); }}
          >
            Continue →
          </button>
        </motion.div>
      </AppShell>
    );
  }

  // ── Active Session ────────────────────────────────────────────────────────
  if (timer.hasStarted) {
    return (
      <>
        <div className="session-bg fixed inset-0 z-50 flex flex-col items-center justify-center select-none">
          {/* Progress bar */}
          <div
            className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-sage-300 to-lavender-300 transition-all duration-1000 rounded-r"
            style={{ width: `${timer.progress}%` }}
          />

          {/* Lives display — top right */}
          <div className="absolute top-6 right-6 flex flex-col items-end gap-1">
            <LivesDisplay lives={lives} max={maxLives} />
            <p className="text-white/30 text-xs">{lives} early exits left</p>
          </div>

          {/* Fullscreen indicator — top left */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-sage-400 animate-pulse" />
            <span className="text-white/30 text-xs uppercase tracking-widest">Focus Mode</span>
          </div>

          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* Timer */}
            <div className="font-serif text-8xl md:text-9xl text-white/90 tracking-tight mb-2 tabular-nums">
              {timer.timeLeftFormatted}
            </div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-16">
              Focus Session · {selectedDuration}min
            </p>

            {/* Breathing ring */}
            <div
              className="w-28 h-28 rounded-full breath-ring mb-14"
              style={{
                background: 'radial-gradient(circle, rgba(122,158,126,0.25), rgba(122,158,126,0.04))',
                border: '1.5px solid rgba(122,158,126,0.35)',
              }}
            />

            {/* Quote */}
            <p className="text-white/40 italic text-sm max-w-xs text-center leading-relaxed mb-12">
              "{sessionQuote.text}"
              <br />
              <span className="text-white/25 text-xs not-italic">— {sessionQuote.author}</span>
            </p>

            {/* Controls */}
            <div className="flex gap-3">
              <button
                onClick={() => timer.isRunning ? timer.pause() : timer.start()}
                className="px-6 py-2.5 rounded-full bg-white/10 border border-white/20 text-white/70 text-sm hover:bg-white/20 transition-all"
              >
                {timer.isRunning ? 'Pause' : 'Resume'}
              </button>

              {/* End early — disabled if no lives */}
              <button
                onClick={requestEndEarly}
                disabled={!hasLives}
                className={`px-6 py-2.5 rounded-full border text-sm transition-all ${
                  hasLives
                    ? 'bg-white/10 border-white/20 text-white/60 hover:bg-white/20'
                    : 'bg-red-900/30 border-red-500/30 text-red-400/60 cursor-not-allowed'
                }`}
                title={!hasLives ? 'No lives remaining — complete the session' : ''}
              >
                {hasLives ? `End early (${lives} ❤️)` : 'No lives left — keep going!'}
              </button>
            </div>

            {!hasLives && (
              <p className="text-red-400/60 text-xs mt-4 max-w-xs text-center">
                You've used all early-exit lives. Lives refresh on {nextRefreshDate}.
              </p>
            )}
          </motion.div>
        </div>

        {/* Confirm end dialog */}
        <AnimatePresence>
          {showConfirmEnd && (
            <ConfirmEndDialog
              lives={lives}
              onConfirm={confirmEndEarly}
              onCancel={cancelEndEarly}
            />
          )}
        </AnimatePresence>

        {/* Tab switch warning */}
        <AnimatePresence>
          {showTabWarning && (
            <TabWarningOverlay
              onDismiss={dismissTabWarning}
              livesLeft={lives}
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  // ── Session Setup ─────────────────────────────────────────────────────────
  return (
    <AppShell>
      <h1 className="font-serif text-3xl mb-2">Focus Sessions</h1>
      <p className="text-gray-500 mb-8">Create a space of intentional presence</p>

      {/* Lives status card */}
      {!loading && (
        <motion.div
          className="glass p-5 mb-6 flex items-center justify-between"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm mb-0.5">
              Early-exit lives
            </p>
            <p className="text-xs text-gray-400">
              {lives === maxLives
                ? 'All lives available'
                : lives === 0
                ? `Refreshes ${nextRefreshDate}`
                : `${maxLives - lives} used · Refreshes ${nextRefreshDate}`}
            </p>
          </div>
          <LivesDisplay lives={lives} max={maxLives} />
        </motion.div>
      )}

      <div className="glass p-8 text-center mb-6">
        <h2 className="font-serif text-xl mb-2">How long would you like to focus?</h2>
        <p className="text-gray-400 text-sm mb-7">Choose a duration that matches your energy</p>

        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {DURATIONS.map(d => (
            <button
              key={d}
              onClick={() => { setSelectedDuration(d); timer.reset(); }}
              className={`px-5 py-2 rounded-full border text-sm font-medium transition-all duration-200 ${
                selectedDuration === d
                  ? 'bg-sage-400 border-sage-400 text-white shadow-lg shadow-sage-400/25'
                  : 'bg-transparent border-sage-200/50 text-gray-500 hover:border-sage-400 hover:text-sage-700'
              }`}
            >
              {d}m
            </button>
          ))}
        </div>

        <motion.button
          className="btn-primary text-base px-10 py-4"
          whileTap={{ scale: 0.97 }}
          onClick={handleStart}
        >
          Start {selectedDuration} minute session
        </motion.button>

        {!hasLives && (
          <p className="text-red-400 text-xs mt-4">
            ⚠️ No early-exit lives remaining. Once you start, you must complete the session.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: '❤️', title: '7 lives system', desc: 'You get 7 early exits per 3 months. Use them wisely.' },
          { icon: '🖥️', title: 'Fullscreen lock', desc: 'Session enters fullscreen to minimize distractions.' },
          { icon: '👁️', title: 'Tab detection', desc: 'Switching tabs during a session costs a life.' },
          { icon: '📞', title: 'Calls allowed', desc: 'Emergency calls always come through.' },
        ].map(f => (
          <div key={f.title} className="glass p-5">
            <div className="text-2xl mb-2">{f.icon}</div>
            <h4 className="text-sm font-semibold mb-1">{f.title}</h4>
            <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}