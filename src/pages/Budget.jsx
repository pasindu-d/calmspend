const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Target, AlertTriangle, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { format, startOfMonth, endOfMonth } from 'date-fns';
import { CATEGORIES, formatCurrency } from '@/lib/categories';
import { useUserPrefs } from '@/lib/useUserPrefs';
import AppLayout from '@/components/layout/AppLayout';

export default function Budget() {
  const { prefs } = useUserPrefs();
  const queryClient = useQueryClient();
  const now = new Date();
  const currentMonthKey = format(now, 'yyyy-MM');
  const monthLabel = format(now, 'MMMM yyyy');

  const [saving, setSaving] = useState(false);
  const [totalBudget, setTotalBudget] = useState('');
  const [catLimits, setCatLimits] = useState({});
  const [editMode, setEditMode] = useState(false);

  const { data: budgets = [] } = useQuery({
    queryKey: ['budgets-page'],
    queryFn: () => db.entities.Budget.list('-created_date', 12),
  });

  // Sync form when budget data loads
  const currentBudgetData = budgets.find(b => b.month === currentMonthKey);
  if (currentBudgetData && !totalBudget && !editMode) {
    setTotalBudget(currentBudgetData.total_budget?.toString() || '');
    const limits = {};
    (currentBudgetData.category_limits || []).forEach(cl => { limits[cl.category] = cl.limit?.toString(); });
    setCatLimits(limits);
  }

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses-budget'],
    queryFn: () => db.entities.Expense.list('-date', 200),
  });

  const currentBudget = currentBudgetData;
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd');
  const monthExpenses = expenses.filter(e => e.date >= monthStart && e.date <= monthEnd);
  const totalSpent = monthExpenses.reduce((s, e) => s + (e.amount || 0), 0);

  const catSpending = monthExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + (e.amount || 0);
    return acc;
  }, {});

  const handleSave = async () => {
    if (!totalBudget) return;
    setSaving(true);
    const categoryLimitsArr = Object.entries(catLimits)
      .filter(([, v]) => v && !isNaN(parseFloat(v)))
      .map(([category, limit]) => ({ category, limit: parseFloat(limit) }));

    const data = {
      month: currentMonthKey,
      total_budget: parseFloat(totalBudget),
      category_limits: categoryLimitsArr,
      currency: prefs.currency,
    };

    if (currentBudget) {
      await db.entities.Budget.update(currentBudget.id, data);
    } else {
      await db.entities.Budget.create(data);
    }
    await queryClient.invalidateQueries();
    setSaving(false);
    setEditMode(false);
  };

  const budgetTotal = parseFloat(totalBudget) || currentBudget?.total_budget || 0;
  const overallPct = budgetTotal > 0 ? Math.min((totalSpent / budgetTotal) * 100, 100) : 0;
  const isOverAll = totalSpent > budgetTotal && budgetTotal > 0;

  return (
    <AppLayout>
      <div className="min-h-screen bg-background pb-4">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">Budget Planner</h1>
            <p className="text-sm text-muted-foreground">{monthLabel}</p>
          </div>
          <button
            onClick={() => setEditMode(!editMode)}
            className="flex items-center gap-1.5 bg-primary/10 text-primary text-sm font-medium px-3 py-2 rounded-xl"
          >
            {editMode ? <><Check className="w-3.5 h-3.5" /> Done</> : <><Plus className="w-3.5 h-3.5" /> {currentBudget ? 'Edit' : 'Set Budget'}</>}
          </button>
        </div>

        {/* Overall budget card */}
        <div className="mx-4 mb-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Target className="w-4 h-4 text-primary" />
                </div>
                <span className="font-semibold text-foreground text-sm">Monthly Budget</span>
              </div>
              {isOverAll && (
                <div className="flex items-center gap-1 text-destructive text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Over budget!
                </div>
              )}
            </div>

            {editMode ? (
              <Input
                type="number"
                placeholder="Enter total budget..."
                value={totalBudget}
                onChange={e => setTotalBudget(e.target.value)}
                className="h-12 rounded-xl mb-3 text-lg font-bold"
              />
            ) : (
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Spent: <strong className="text-foreground">{formatCurrency(totalSpent, prefs.currency)}</strong></span>
                  <span className="text-muted-foreground">Budget: <strong className="text-foreground">{budgetTotal > 0 ? formatCurrency(budgetTotal, prefs.currency) : 'Not set'}</strong></span>
                </div>
                {budgetTotal > 0 && (
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${overallPct}%` }}
                      transition={{ duration: 1 }}
                      className={`h-full rounded-full ${isOverAll ? 'bg-destructive' : overallPct > 80 ? 'bg-warning' : 'bg-primary'}`}
                    />
                  </div>
                )}
              </div>
            )}

            {budgetTotal > 0 && !editMode && (
              <p className={`text-xs font-medium ${isOverAll ? 'text-destructive' : 'text-muted-foreground'}`}>
                {isOverAll
                  ? `${formatCurrency(totalSpent - budgetTotal, prefs.currency)} over budget`
                  : `${formatCurrency(budgetTotal - totalSpent, prefs.currency)} remaining`}
              </p>
            )}
          </div>
        </div>

        {/* Category limits */}
        <div className="mx-4">
          <h3 className="text-sm font-semibold text-foreground mb-3">Category Budgets</h3>
          <div className="space-y-2">
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const spent = catSpending[key] || 0;
              const limit = parseFloat(
                catLimits[key] || currentBudget?.category_limits?.find(c => c.category === key)?.limit || 0
              );
              const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
              const isOver = spent > limit && limit > 0;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-card border border-border rounded-2xl p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 ${cat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className="text-lg">{cat.emoji}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm font-medium text-foreground">{cat.label}</span>
                        {editMode ? (
                          <Input
                            type="number"
                            placeholder="Limit"
                            value={catLimits[key] || ''}
                            onChange={e => setCatLimits(prev => ({ ...prev, [key]: e.target.value }))}
                            className="w-24 h-7 text-xs rounded-lg text-right"
                          />
                        ) : (
                          <span className={`text-xs font-medium ${isOver ? 'text-destructive' : 'text-muted-foreground'}`}>
                            {formatCurrency(spent, prefs.currency)}
                            {limit > 0 && ` / ${formatCurrency(limit, prefs.currency)}`}
                          </span>
                        )}
                      </div>
                      {limit > 0 && !editMode && (
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${isOver ? 'bg-destructive' : pct > 80 ? 'bg-warning' : 'bg-primary'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {editMode && (
            <Button onClick={handleSave} disabled={saving || !totalBudget} className="w-full h-12 rounded-2xl mt-4 font-semibold">
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : 'Save Budget'}
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}