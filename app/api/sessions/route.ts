// app/api/sessions/route.ts
// REST endpoint for focus sessions.
// GET /api/sessions?uid=xxx  → returns user sessions
// POST /api/sessions          → creates a new session

import { NextRequest, NextResponse } from 'next/server';

// Note: In production, validate the Firebase ID token on every request.
// For brevity here we skip that, but see the commented example below.

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, duration, startTime, endTime, completed } = body;

    if (!userId || !duration || !startTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // In a real app, write to Firestore here via the Admin SDK.
    // The client-side lib/firestore.ts handles this directly using the Firebase client SDK,
    // so this route is available for server-side integrations (e.g., webhooks).

    return NextResponse.json({
      success: true,
      message: 'Session recorded',
      data: { userId, duration, startTime, endTime, completed },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('uid');
  if (!uid) {
    return NextResponse.json({ error: 'uid is required' }, { status: 400 });
  }

  // Fetch sessions from Firestore via Admin SDK in production.
  // Client components use lib/firestore.ts directly.
  return NextResponse.json({ sessions: [], uid });
}
