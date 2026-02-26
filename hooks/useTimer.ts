// hooks/useTimer.ts
// Countdown timer logic extracted into a clean hook.

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTimerOptions {
  duration: number;        // total seconds
  onComplete?: () => void;
}

export function useTimer({ duration, onComplete }: UseTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const start = useCallback(() => {
    setIsRunning(true);
    setHasStarted(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
  clear();
  setIsRunning(false);
  setHasStarted(false);
  setTimeLeft(duration);
}, [duration]);

// ← ADD THIS: reset timer whenever duration changes
useEffect(() => {
  clear();
  setIsRunning(false);
  setHasStarted(false);
  setTimeLeft(duration);
}, [duration]);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setIsRunning(false);
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clear;
  }, [isRunning, onComplete]);

  const progress = ((duration - timeLeft) / duration) * 100;
  const elapsedSeconds = duration - timeLeft;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  const fmt = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return {
    timeLeft,
    timeLeftFormatted: fmt(timeLeft),
    isRunning,
    hasStarted,
    progress,
    elapsedSeconds,
    elapsedMinutes,
    start,
    pause,
    reset,
  };
}
