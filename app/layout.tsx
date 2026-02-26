// app/layout.tsx
import type { Metadata } from 'next';
import { DM_Sans, DM_Serif_Display } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600'],
});

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: '400',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'Blockora — Reclaim your focus',
  description: 'A premium digital wellbeing platform. Build intentional screen habits with mindful focus sessions, mood tracking, and behavioral insights.',
  keywords: ['digital wellbeing', 'screen time', 'focus', 'mindfulness', 'productivity'],
  openGraph: {
    title: 'Blockora',
    description: 'Reclaim your focus. Build mindful digital habits.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${dmSans.variable} ${dmSerif.variable} font-sans`}>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3000,
                style: {
                  fontFamily: 'var(--font-sans)',
                  borderRadius: '12px',
                  background: '#2d3748',
                  color: '#fff',
                  fontSize: '14px',
                },
                success: {
                  style: { background: '#4d7353' },
                  iconTheme: { primary: '#fff', secondary: '#4d7353' },
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}