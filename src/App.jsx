import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useSubscriptions } from './hooks/useSubscriptions';
import Onboarding from './components/Onboarding';

// ─── App Context ───────────────────────────────────────────────────────────
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Placeholder screens — replaced in Parts 2-5
const ComingSoon = ({ name }) => (
  <div className="flex items-center justify-center h-64 text-iq-muted">
    <div className="text-center">
      <div className="text-4xl mb-3">🚧</div>
      <p className="font-medium">{name} — coming soon</p>
      <p className="text-sm mt-1 text-iq-subtle">This screen is built in a later part of ExitIQ</p>
    </div>
  </div>
);

const SCREENS = {
  dashboard:     () => <ComingSoon name="Dashboard" />,
  subscriptions: () => <ComingSoon name="Subscription Tracker" />,
  darkpatterns:  () => <ComingSoon name="Dark Pattern Detector" />,
  coach:         () => <ComingSoon name="Cancellation Coach" />,
  savings:       () => <ComingSoon name="Savings Simulator" />,
  calendar:      () => <ComingSoon name="Calendar" />,
  discover:      () => <ComingSoon name="Discover" />,
  assistant:     () => <ComingSoon name="AI Assistant" />,
};

const NAV_ITEMS = [
  { id: 'dashboard',     icon: '⬡',  label: 'Home'     },
  { id: 'subscriptions', icon: '📋', label: 'Tracker'  },
  { id: 'calendar',      icon: '📅', label: 'Calendar' },
  { id: 'darkpatterns',  icon: '🔍', label: 'Detector' },
  { id: 'savings',       icon: '💰', label: 'Savings'  },
  { id: 'assistant',     icon: '✦',  label: 'Ask AI'   },
];

export default function App() {
  const [hasOnboarded, setHasOnboarded] = useLocalStorage('iq_onboarded', false);
  const [activeScreen, setActiveScreen] = useLocalStorage('iq_screen', 'dashboard');
  const [theme, setTheme] = useLocalStorage('iq_theme', 'dark');
  const [notifDays, setNotifDays] = useLocalStorage('iq_notif_days', 3);
  const [toast, setToast] = useState(null);
  const subscriptionAPI = useSubscriptions();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const showToast = (message, type = 'info', duration = 3500) => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => setToast(t => t?.id === id ? null : t), duration);
  };

  const contextValue = {
    activeScreen, setActiveScreen,
    theme, setTheme,
    notifDays, setNotifDays,
    showToast,
    ...subscriptionAPI,
  };

  if (!hasOnboarded) {
    return (
      <AppContext.Provider value={contextValue}>
        <div className="relative min-h-screen overflow-hidden">
          <div className="orb orb-1" aria-hidden="true" />
          <div className="orb orb-2" aria-hidden="true" />
          <div className="orb orb-3" aria-hidden="true" />
          <Onboarding onComplete={() => setHasOnboarded(true)} />
        </div>
      </AppContext.Provider>
    );
  }

  const Screen = SCREENS[activeScreen] || SCREENS.dashboard;

  return (
    <AppContext.Provider value={contextValue}>
      <div className="relative min-h-screen">
        <div className="orb orb-1" aria-hidden="true" />
        <div className="orb orb-2" aria-hidden="true" />

        <main className="relative z-10 pb-24 lg:pb-8 lg:pl-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Screen />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom nav (mobile) / Side nav (desktop) */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 lg:top-0 lg:left-0 lg:bottom-0 lg:right-auto lg:w-16
            glass-strong border-t border-iq-border lg:border-t-0 lg:border-r
            flex lg:flex-col items-center justify-around lg:justify-center lg:gap-2
            px-2 py-3 lg:px-0 lg:py-6"
          aria-label="Main navigation"
        >
          <div className="hidden lg:flex mb-6 items-center justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-iq flex items-center justify-center
              text-white font-black text-sm shadow-iq">
              IQ
            </div>
          </div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all
                text-xs font-medium
                ${activeScreen === item.id
                  ? 'text-iq-primary bg-iq-primary/10'
                  : 'text-iq-muted hover:text-iq-text hover:bg-iq-elevated'}`}
              aria-label={item.label}
              aria-current={activeScreen === item.id ? 'page' : undefined}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span className="hidden sm:block">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Toast notifications */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 80, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50
                px-5 py-3 rounded-2xl glass-strong shadow-lg text-sm font-medium
                flex items-center gap-2 max-w-sm w-full mx-4
                ${toast.type === 'success' ? 'border-iq-success/30 text-iq-success' :
                  toast.type === 'error'   ? 'border-iq-danger/30 text-iq-danger' :
                                             'border-iq-primary/30 text-iq-text'}`}
              role="alert" aria-live="polite"
            >
              <span>{toast.type === 'success' ? '✓' : toast.type === 'error' ? '✗' : 'ℹ'}</span>
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}
