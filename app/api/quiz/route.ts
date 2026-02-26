// app/api/quiz/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, mood, stress, sleep, focus, craving } = body;

    if (!userId || [mood, stress, sleep, focus, craving].some(v => v == null)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate rule-based insights server-side
    const insights: string[] = [];

    if (craving >= 4) {
      insights.push('High screen craving detected. A 15-minute focus session can help reset the impulse cycle.');
    }
    if (stress >= 4 && sleep <= 2) {
      insights.push('High stress combined with poor sleep significantly increases phone dependency. Prioritize sleep tonight.');
    }
    if (mood >= 4 && focus >= 4) {
      insights.push("You're in an optimal state. Consider tackling your most important work in a 45-60 minute focus block.");
    }

    return NextResponse.json({ success: true, insights });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
