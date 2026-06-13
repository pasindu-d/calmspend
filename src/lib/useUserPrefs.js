import { useState, useEffect } from 'react';

const PREFS_KEY = 'calmspend_prefs';

const defaults = {
  currency: 'USD',
  darkMode: false,
  onboardingDone: false,
  trialStarted: null,
  isPremium: false,
  name: '',
};

export function useUserPrefs() {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  const updatePrefs = (updates) => {
    setPrefs(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Apply dark mode
  useEffect(() => {
    if (prefs.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [prefs.darkMode]);

  // Check if trial has expired (7 days)
  const trialExpired = prefs.trialStarted
    ? (Date.now() - new Date(prefs.trialStarted).getTime()) > 7 * 24 * 60 * 60 * 1000
    : false;

  const hasAccess = prefs.isPremium || !trialExpired;

  return { prefs, updatePrefs, trialExpired, hasAccess };
}