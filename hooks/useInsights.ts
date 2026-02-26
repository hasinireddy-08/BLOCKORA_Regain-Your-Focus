// hooks/useInsights.ts
// Generates personalized, rule-based insights from sessions + quiz data.
// This powers the "AI-like feedback" feature without needing an AI API.

import { useMemo } from 'react';
import type { FocusSession, QuizResponse, Insight } from '@/types';

export function useInsights(sessions: FocusSession[], quizResponses: QuizResponse[]): Insight[] {
  return useMemo(() => {
    const insights: Insight[] = [];
    if (!sessions.length) return insights;

    const totalMinutes = sessions.reduce((a, b) => a + b.duration, 0);
    const avgDuration = Math.round(totalMinutes / sessions.length);
    const completedSessions = sessions.filter(s => s.completed);
    const completionRate = Math.round((completedSessions.length / sessions.length) * 100);

    // Week-over-week comparison
    const now = new Date();
    const thisWeekSessions = sessions.filter(s => {
      const d = new Date(s.startTime);
      const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      return diff < 7;
    });
    const lastWeekSessions = sessions.filter(s => {
      const d = new Date(s.startTime);
      const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 7 && diff < 14;
    });

    const thisWeekMin = thisWeekSessions.reduce((a, b) => a + b.duration, 0);
    const lastWeekMin = lastWeekSessions.reduce((a, b) => a + b.duration, 0);

    if (lastWeekMin > 0) {
      const pctChange = Math.round(((thisWeekMin - lastWeekMin) / lastWeekMin) * 100);
      if (pctChange > 0) {
        insights.push({
          icon: '📈',
          title: 'Weekly Progress',
          body: `You focused ${pctChange}% more this week compared to last week. Excellent momentum!`,
          type: 'positive',
        });
      } else if (pctChange < -10) {
        insights.push({
          icon: '💡',
          title: 'Stay consistent',
          body: `Your focus time dipped ${Math.abs(pctChange)}% this week. Even short sessions help maintain your streak.`,
          type: 'warning',
        });
      }
    }

    // Session duration insight
    if (avgDuration >= 25) {
      insights.push({
        icon: '🎯',
        title: 'Deep Focus',
        body: `Your average session is ${avgDuration} minutes — you're practicing deep work effectively.`,
        type: 'positive',
      });
    } else if (avgDuration < 15 && sessions.length > 5) {
      insights.push({
        icon: '⏱',
        title: 'Try longer sessions',
        body: 'Your sessions average under 15 minutes. Research shows 20–25 minute blocks produce the best cognitive results.',
        type: 'neutral',
      });
    }

    // Completion rate
    if (completionRate >= 80) {
      insights.push({
        icon: '🏆',
        title: 'High completion rate',
        body: `You complete ${completionRate}% of your sessions — a strong indicator of growing self-discipline.`,
        type: 'positive',
      });
    }

    // Quiz-based insights
    if (quizResponses.length >= 2) {
      const latest = quizResponses[0];
      const previous = quizResponses[1];

      if (latest.mood > previous.mood) {
        insights.push({
          icon: '🌱',
          title: 'Mood improving',
          body: 'Your mood score improved since last check-in. Your focus practice is working.',
          type: 'positive',
        });
      }

      if (latest.stress > 3 && avgDuration >= 20) {
        insights.push({
          icon: '🌬️',
          title: 'Stress & sessions',
          body: 'Your stress levels are elevated. Longer focus sessions with breathing exercises can reduce cortisol by up to 20%.',
          type: 'neutral',
        });
      }

      if (latest.sleep < 3 && latest.craving > 3) {
        insights.push({
          icon: '🌙',
          title: 'Sleep & screen time',
          body: 'Poor sleep is linked to higher screen cravings. Try avoiding screens 1 hour before bed.',
          type: 'warning',
        });
      }
    }

    // Morning session insight
    const morningSessions = sessions.filter(s => {
      const h = new Date(s.startTime).getHours();
      return h >= 6 && h < 12;
    });
    if (morningSessions.length > sessions.length * 0.5) {
      insights.push({
        icon: '🌅',
        title: 'Morning focus champion',
        body: 'Over half your sessions happen in the morning — when your prefrontal cortex is at peak performance.',
        type: 'positive',
      });
    }

    return insights.slice(0, 5);
  }, [sessions, quizResponses]);
}
