const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Globe, Moon, Sun, Crown, Bell, Shield, LogOut, ChevronRight, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useUserPrefs } from '@/lib/useUserPrefs';
import { CURRENCIES, formatCurrency } from '@/lib/categories';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format, differenceInDays } from 'date-fns';
import AppLayout from '@/components/layout/AppLayout';

export default function Settings() {
  const navigate = useNavigate();
  const { prefs, updatePrefs, trialExpired, hasAccess } = useUserPrefs();
  const [user, setUser] = useState(null);
  const [name, setName] = useState(prefs.name || '');

  useEffect(() => {
    db.auth.me().then(u => {
      setUser(u);
      if (u?.full_name) setName(u.full_name);
    }).catch(() => {});
  }, []);

  const trialDaysLeft = prefs.trialStarted
    ? Math.max(0, 7 - differenceInDays(new Date(), new Date(prefs.trialStarted)))
    : 7;

  const handleLogout = () => {
    db.auth.logout('/splash');
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background pb-4">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 bg-card border border-border rounded-xl flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 text-foreground" />
          </button>
          <h1 className="text-lg font-heading font-bold text-foreground">Settings</h1>
        </div>

        {/* Profile card */}
        <div className="mx-4 mb-6">
          <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-teal-600 rounded-2xl flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-white">
                {(user?.full_name || name || '?')[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground truncate">{user?.full_name || name || 'User'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email || ''}</p>
              {!trialExpired && !prefs.isPremium && (
                <span className="inline-block mt-1 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                  Free Trial: {trialDaysLeft} days left
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Subscription banner */}
        {!prefs.isPremium && (
          <div className="mx-4 mb-6">
            <motion.div
              className="rounded-2xl p-4 overflow-hidden relative"
              style={{ background: 'linear-gradient(135deg, #4DB6AC, #26A69A)' }}
            >
              <div className="absolute top-[-20px] right-[-20px] w-24 h-24 rounded-full bg-white/10" />
              <div className="flex items-center gap-3">
                <Crown className="w-8 h-8 text-yellow-300 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-white font-bold text-sm">Upgrade to Premium</p>
                  <p className="text-white/80 text-xs mt-0.5">Unlimited history, AI insights, cloud backup</p>
                  <p className="text-white font-semibold text-xs mt-1">$1.99/month after trial</p>
                </div>
              </div>
              <button
                onClick={() => updatePrefs({ isPremium: true })}
                className="mt-3 w-full bg-white text-primary font-semibold text-sm py-2.5 rounded-xl"
              >
                Start Premium
              </button>
            </motion.div>
          </div>
        )}

        {prefs.isPremium && (
          <div className="mx-4 mb-6">
            <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
              <Crown className="w-6 h-6 text-yellow-500" />
              <div>
                <p className="text-sm font-semibold text-foreground">Premium Active</p>
                <p className="text-xs text-muted-foreground">All features unlocked</p>
              </div>
            </div>
          </div>
        )}

        {/* Settings sections */}
        <div className="mx-4 space-y-4">
          {/* Currency */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Currency</p>
            <div className="grid grid-cols-3 gap-2">
              {CURRENCIES.map(c => (
                <button
                  key={c.code}
                  onClick={() => updatePrefs({ currency: c.code })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-all border ${
                    prefs.currency === c.code
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  {c.symbol} {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-4 pb-3">Appearance</p>
            <button
              onClick={() => updatePrefs({ darkMode: !prefs.darkMode })}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {prefs.darkMode ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
                <span className="text-sm text-foreground">Dark Mode</span>
              </div>
              <div className={`w-11 h-6 rounded-full transition-colors ${prefs.darkMode ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
                <div className={`w-4 h-4 bg-white rounded-full mt-1 transition-all ${prefs.darkMode ? 'ml-6' : 'ml-1'}`} />
              </div>
            </button>
          </div>

          {/* Account actions */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-4 pb-3">Account</p>
            {[
              { icon: Shield, label: 'Privacy Policy', action: () => {} },
              { icon: Bell, label: 'Notifications', action: () => {} },
            ].map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                onClick={action}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors border-t border-border/50"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">{label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors border-t border-border/50"
            >
              <LogOut className="w-4 h-4 text-destructive" />
              <span className="text-sm text-destructive font-medium">Sign Out</span>
            </button>
          </div>
        </div>

        {/* App info */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">CalmSpend AI v1.0</p>
          <p className="text-xs text-muted-foreground mt-0.5">Track Smarter. Live Better.</p>
        </div>
      </div>
    </AppLayout>
  );
}