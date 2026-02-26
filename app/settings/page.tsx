// app/settings/page.tsx
'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { useAppStore } from '@/contexts/store';
import { useTheme } from '@/contexts/ThemeContext';
import { saveUserSettings } from '@/lib/firestore';
import toast from 'react-hot-toast';

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 border-0 ${
        on ? 'bg-sage-400' : 'bg-gray-200'
      }`}
    >
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
        on ? 'left-[calc(100%-22px)]' : 'left-0.5'
      }`} />
    </button>
  );
}

export default function SettingsPage() {
  const { user, profile, signOut } = useAuth();
  const { settings, updateSettings } = useAppStore();
  const { theme, toggleTheme } = useTheme(); // ✅ dark mode hook
  const router = useRouter();

  const toggleSetting = async (key: keyof typeof settings) => {
    const newVal = !settings[key];
    updateSettings({ [key]: newVal });
    if (user) {
      try {
        await saveUserSettings(user.uid, { [key]: newVal });
      } catch (err) {
        console.error('Failed to save setting:', err);
      }
    }
    toast.success('Setting updated');
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out. See you soon 🌿');
    router.replace('/');
  };

  // ✅ Removed darkMode from this list — it's handled separately below
  const settingsList = [
    { key: 'notifications' as const, label: 'Push Notifications', desc: 'Reminders to start your daily session' },
    { key: 'weeklyReport' as const, label: 'Weekly Report', desc: 'Email digest of your progress every Sunday' },
    { key: 'motivationalQuotes' as const, label: 'Daily Quotes', desc: 'Morning motivational quote notifications' },
    { key: 'soundEffects' as const, label: 'Ambient Sounds', desc: 'Gentle sounds during focus sessions' },
  ];

  const displayName = user?.displayName || profile?.name || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <AppShell>
      <h1 className="font-serif text-3xl mb-2 dark:text-gray-100">Settings</h1>
      <p className="text-gray-500 mb-8">Customize your Blockora experience</p>

      {/* Profile */}
      <motion.div className="glass p-6 mb-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-4">Profile</p>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sage-300 to-lavender-300 flex items-center justify-center text-white font-serif text-xl">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-full h-full rounded-full object-cover" />
            ) : initial}
          </div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-100">{displayName}</p>
            <p className="text-sm text-gray-400">{user?.email}</p>
          </div>
        </div>
      </motion.div>

      {/* Preferences */}
      <motion.div className="glass p-6 mb-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-4">Preferences</p>
        <div className="space-y-0">

          {/* Regular settings toggles */}
          {settingsList.map(s => (
            <div key={s.key} className="flex items-center justify-between py-4 border-b border-sage-50 dark:border-sage-900">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
              </div>
              <Toggle on={settings[s.key] as boolean} onToggle={() => toggleSetting(s.key)} />
            </div>
          ))}

          {/* ✅ Dark Mode — uses ThemeContext, not settings store */}
          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                Dark Mode {theme === 'dark' ? '🌙' : '☀️'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">Switch between light and dark theme</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 border-0 ${
                theme === 'dark' ? 'bg-sage-400' : 'bg-gray-200'
              }`}
            >
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
                theme === 'dark' ? 'left-[calc(100%-22px)]' : 'left-0.5'
              }`} />
            </button>
          </div>

        </div>
      </motion.div>

      {/* Data & Privacy */}
      <motion.div className="glass p-6 mb-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-3">Data & Privacy</p>
        <p className="text-sm text-gray-500 leading-relaxed mb-5">
          Blockora stores all your data in your personal Firestore collection. We never sell or share your data with third parties.
        </p>
        <div className="flex gap-3 flex-wrap">
          <button
            className="btn-secondary text-sm px-4 py-2"
            onClick={() => toast.success('Data export coming soon')}
          >
            Export my data
          </button>
          <button
            className="text-sm px-4 py-2 rounded-full bg-red-50 text-red-500 border border-red-100 hover:bg-red-100 transition-colors"
            onClick={() => toast('Reset requires confirmation in production', { icon: '⚠️' })}
          >
            Clear all data
          </button>
        </div>
      </motion.div>

      <button
        onClick={handleSignOut}
        className="btn-secondary w-full justify-center text-gray-600 dark:text-gray-300"
      >
        Sign out
      </button>

      <p className="text-center text-xs text-gray-300 mt-6">
        Blockora v1.0.0 · Privacy-first · Made with 🌿
      </p>
    </AppShell>
  );
}
