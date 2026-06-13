const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Bell } from 'lucide-react';

import { useQuery } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import AppLayout from '@/components/layout/AppLayout';
import WalletCard from '@/components/home/WalletCard';
import AIInsightCard from '@/components/home/AIInsightCard';
import RecentExpenses from '@/components/home/RecentExpenses';
import { useUserPrefs } from '@/lib/useUserPrefs';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Home() {
  const { prefs } = useUserPrefs();
  const [user, setUser] = useState(null);

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  const now = new Date();
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd');
  const monthLabel = format(now, 'MMMM');

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses-home'],
    queryFn: () => db.entities.Expense.list('-date', 50),
  });

  const { data: budgets = [] } = useQuery({
    queryKey: ['budgets'],
    queryFn: () => db.entities.Budget.list('-created_date', 12),
  });

  const monthExpenses = expenses.filter(e => e.date >= monthStart && e.date <= monthEnd);
  const totalSpent = monthExpenses.reduce((s, e) => s + (e.amount || 0), 0);

  const currentMonthKey = format(now, 'yyyy-MM');
  const currentBudget = budgets.find(b => b.month === currentMonthKey);

  const displayName = user?.full_name?.split(' ')[0] || prefs.name || 'there';

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm text-muted-foreground">{getGreeting()},</p>
            <h1 className="text-xl font-heading font-bold text-foreground">
              {displayName} 👋
            </h1>
          </motion.div>
          <div className="flex gap-2">
            <Link to="/settings" className="w-9 h-9 bg-card border border-border rounded-xl flex items-center justify-center">
              <Settings className="w-4.5 h-4.5 text-muted-foreground w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Wallet Card */}
        <WalletCard
          totalSpent={totalSpent}
          budget={currentBudget?.total_budget || 0}
          currency={prefs.currency}
          monthLabel={monthLabel}
        />

        {/* Quick stats */}
        <div className="mx-4 mt-4 grid grid-cols-3 gap-2">
          {[
            {
              label: 'Today',
              value: expenses.filter(e => e.date === format(now, 'yyyy-MM-dd')).reduce((s, e) => s + e.amount, 0),
            },
            {
              label: 'This Week',
              value: expenses.filter(e => {
                const d = new Date(e.date);
                const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7);
                return d >= weekAgo;
              }).reduce((s, e) => s + e.amount, 0),
            },
            {
              label: 'Expenses',
              value: monthExpenses.length,
              isCount: true,
            },
          ].map(({ label, value, isCount }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">{label}</p>
              <p className="text-sm font-bold text-foreground">
                {isCount ? value : `$${value.toFixed(0)}`}
              </p>
            </div>
          ))}
        </div>

        {/* AI Insight */}
        <div className="mt-4">
          <AIInsightCard expenses={monthExpenses} currency={prefs.currency} />
        </div>

        {/* Recent Expenses */}
        <div className="mt-4 pb-4">
          <RecentExpenses expenses={expenses} currency={prefs.currency} />
        </div>
      </div>
    </AppLayout>
  );
}