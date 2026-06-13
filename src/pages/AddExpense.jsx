const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mic, Keyboard, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CATEGORIES, PAYMENT_METHODS, formatCurrency } from '@/lib/categories';
import VoiceInput from '@/components/expense/VoiceInput';
import { useUserPrefs } from '@/lib/useUserPrefs';
import AppLayout from '@/components/layout/AppLayout';

const CATEGORY_LIST = Object.entries(CATEGORIES);

export default function AddExpense() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { prefs } = useUserPrefs();
  const [mode, setMode] = useState('manual');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    amount: '',
    category: 'food',
    note: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    payment_method: 'cash',
    currency: prefs.currency || 'USD',
    is_voice_input: false,
  });

  const handleVoiceExtracted = (data) => {
    setForm(prev => ({
      ...prev,
      amount: data.amount?.toString() || '',
      category: data.category || 'other',
      note: data.note || '',
      date: data.date || prev.date,
      is_voice_input: true,
    }));
    setMode('manual');
  };

  const handleSave = async () => {
    if (!form.amount || isNaN(parseFloat(form.amount))) return;
    setSaving(true);
    await db.entities.Expense.create({
      ...form,
      amount: parseFloat(form.amount),
    });
    await queryClient.invalidateQueries();
    setSaving(false);
    setSaved(true);
    setTimeout(() => navigate('/'), 900);
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 bg-card border border-border rounded-xl flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 text-foreground" />
          </button>
          <h1 className="text-lg font-heading font-bold text-foreground">Add Expense</h1>
        </div>

        {/* Mode toggle */}
        <div className="mx-4 mb-6">
          <div className="flex bg-muted rounded-2xl p-1 gap-1">
            {[
              { key: 'manual', icon: Keyboard, label: 'Manual' },
              { key: 'voice', icon: Mic, label: 'Voice AI' },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setMode(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  mode === key
                    ? 'bg-card text-primary shadow-sm'
                    : 'text-muted-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'voice' ? (
            <motion.div
              key="voice"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-4 flex flex-col items-center gap-6 py-8"
            >
              <div className="text-center mb-2">
                <h2 className="text-xl font-heading font-bold text-foreground">Voice Input</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Say something like "Spent $25 on lunch today"
                </p>
              </div>
              <VoiceInput onExtracted={handleVoiceExtracted} />
              <div className="w-full mt-4 bg-accent/50 rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Try saying:</p>
                <div className="space-y-1.5">
                  {[
                    '"Spent $50 on groceries yesterday"',
                    '"Paid $120 for electricity bill"',
                    '"Coffee $4.50 this morning"',
                  ].map(ex => (
                    <p key={ex} className="text-xs text-foreground/70 italic">{ex}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="manual"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-4 space-y-5"
            >
              {form.is_voice_input && (
                <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2">
                  <span className="text-primary text-sm">🎙️</span>
                  <span className="text-xs text-primary font-medium">Filled from voice - review and save</span>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    {prefs.currency === 'LKR' ? 'Rs' : prefs.currency === 'INR' ? '₹' : '$'}
                  </span>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={e => setForm(prev => ({ ...prev, amount: e.target.value }))}
                    className="pl-10 h-14 text-2xl font-bold rounded-2xl border-border"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Category
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORY_LIST.map(([key, cat]) => (
                    <button
                      key={key}
                      onClick={() => setForm(prev => ({ ...prev, category: key }))}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-2xl border transition-all ${
                        form.category === key
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-card'
                      }`}
                    >
                      <span className="text-xl">{cat.emoji}</span>
                      <span className="text-[10px] font-medium text-foreground/80 leading-tight text-center">
                        {cat.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Note (optional)
                </label>
                <Input
                  placeholder="Add a note..."
                  value={form.note}
                  onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))}
                  className="h-12 rounded-2xl border-border"
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Date
                </label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
                  className="h-12 rounded-2xl border-border"
                />
              </div>

              {/* Payment method */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                  Payment Method
                </label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(PAYMENT_METHODS).map(([key, method]) => (
                    <button
                      key={key}
                      onClick={() => setForm(prev => ({ ...prev, payment_method: key }))}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm transition-all ${
                        form.payment_method === key
                          ? 'border-primary bg-primary/10 text-primary font-medium'
                          : 'border-border bg-card text-muted-foreground'
                      }`}
                    >
                      <span>{method.emoji}</span>
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Save */}
              <div className="pb-4">
                <Button
                  onClick={handleSave}
                  disabled={!form.amount || saving || saved}
                  className="w-full h-14 rounded-2xl text-base font-semibold"
                >
                  {saved ? (
                    <><Check className="w-5 h-5 mr-2" /> Saved!</>
                  ) : saving ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
                  ) : (
                    'Save Expense'
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}