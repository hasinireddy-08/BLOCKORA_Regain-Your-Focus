# 🌿 Blockora

**A premium digital wellbeing platform** helping users reduce smartphone addiction through intentional, time-bound focus sessions, mood tracking, and behavioral insights.

---

## ✨ Features

- 🔐 **Auth** — Email/password + Google OAuth via Firebase
- 🏠 **Dashboard** — Streak, progress ring, weekly chart, motivational quote
- ⏱ **Focus Sessions** — Fullscreen timer, breathing animation, celebration screen
- 🌙 **Wellbeing Quiz** — Animated 5-question weekly check-in
- 📊 **Analytics** — Recharts visualizations + rule-based AI insights
- ⚙️ **Settings** — Toggle preferences, data export, sign out
- 📱 **Mobile-first** — Responsive with bottom nav on mobile

---

## 🚀 Quick Start

### 1. Clone & install

```bash
git clone https://github.com/yourname/blockora.git
cd blockora
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (e.g., `blockora-prod`)
3. Enable **Authentication** → Sign-in methods → Email/Password + Google
4. Create a **Firestore** database (start in production mode)
5. Go to Project Settings → Your Apps → Add Web App
6. Copy the config values

### 3. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in your Firebase values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

### 4. Firestore Security Rules

In Firebase Console → Firestore → Rules, set:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own documents
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /focusSessions/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /quizResponses/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /settings/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 5. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
blockora/
├── app/
│   ├── page.tsx                # Landing page
│   ├── layout.tsx              # Root layout + fonts + toast
│   ├── globals.css             # Tailwind + custom styles
│   ├── auth/
│   │   ├── login/page.tsx      # Sign in
│   │   └── signup/page.tsx     # Create account
│   ├── dashboard/page.tsx      # Main dashboard
│   ├── focus/page.tsx          # Focus session engine
│   ├── quiz/page.tsx           # Weekly check-in quiz
│   ├── analytics/page.tsx      # Charts + insights
│   ├── settings/page.tsx       # Preferences + account
│   └── api/
│       ├── sessions/route.ts   # Sessions REST API
│       └── quiz/route.ts       # Quiz REST API
├── components/
│   └── layout/
│       └── AppShell.tsx        # Sidebar + mobile nav + auth guard
├── contexts/
│   ├── AuthContext.tsx         # Firebase Auth provider
│   └── store.ts                # Zustand store
├── hooks/
│   ├── useSessions.ts          # Session CRUD + metrics
│   ├── useTimer.ts             # Countdown timer
│   └── useInsights.ts          # Rule-based AI insights
├── lib/
│   ├── firebase.ts             # Firebase initialization
│   └── firestore.ts            # All Firestore operations
├── types/
│   └── index.ts                # TypeScript interfaces
└── ...config files
```

---

## 🗄️ Firestore Schema

### `users/{uid}`
```json
{
  "uid": "string",
  "name": "string",
  "email": "string",
  "photoURL": "string | null",
  "streak": 0,
  "totalSessions": 0,
  "totalMinutes": 0,
  "createdAt": "Timestamp",
  "lastSessionAt": "Timestamp | null"
}
```

### `focusSessions/{id}`
```json
{
  "userId": "string",
  "duration": 25,
  "startTime": "2024-01-01T09:00:00.000Z",
  "endTime": "2024-01-01T09:25:00.000Z",
  "completed": true,
  "mood": 4,
  "createdAt": "Timestamp"
}
```

### `quizResponses/{id}`
```json
{
  "userId": "string",
  "mood": 4,
  "stress": 2,
  "sleep": 4,
  "focus": 5,
  "craving": 2,
  "createdAt": "Timestamp"
}
```

### `settings/{uid}`
```json
{
  "notifications": true,
  "weeklyReport": true,
  "motivationalQuotes": true,
  "darkMode": false,
  "soundEffects": false,
  "defaultSessionDuration": 25,
  "dailyGoalMinutes": 60
}
```

---

## 🚢 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# Project Settings → Environment Variables
# Add all NEXT_PUBLIC_FIREBASE_* variables
```

Or connect your GitHub repo in [vercel.com](https://vercel.com) for automatic deployments.

---

## 🔮 Roadmap

- [ ] Dark mode
- [ ] Push notifications via Firebase Cloud Messaging
- [ ] Spotify ambient audio integration
- [ ] Shareable focus stats cards
- [ ] Team/accountability partner mode
- [ ] Native iOS/Android app (Expo)

---

## 🛡️ Privacy

All user data is stored exclusively in their personal Firestore collection, protected by security rules that prevent cross-user access. Blockora has no analytics tracking, no ads, and no third-party data sharing.
