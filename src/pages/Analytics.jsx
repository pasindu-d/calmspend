const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts';

import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek } from 'date-fns';
import { CATEGORIES, formatCurrency } from '@/lib/categories';
import { useUserPrefs } from '@/lib/useUserPrefs';
import AppLayout from '@/components/layout/AppLayout';

const CHART_COLORS = ['#4DB6AC', '#42A5F5', '#FF7043', '#AB47BC', '#EF5350', '#EC407A', '#26A69A', '#5C6BC0', '#66BB6A', '#29B6F6', '#78909C'];

const tabs = ['Weekly', 'Monthly', 'Categories'];

export default function Analytics() {
  const [activeTab, setActiveTab] = useState('Weekly');
  const { prefs } = useUserPrefs();

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses-analytics'],
    queryFn: () => db.entities.Expense.list('-date', 200),
  });

  const now = new Date();

  // Weekly data (last 7 days)
  const weeklyData = eachDayOfInterval({ start: subDays(now, 6), end: now }).map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const total = expenses
      .filter(e => e.date === dayStr)
      .reduce((s, e) => s + (e.amount || 0), 0);
    return { day: format(day, 'EEE'), total };
  });

  // Monthly data (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const start = format(startOfMonth(d), 'yyyy-MM-dd');
    const end = format(endOfMonth(d), 'yyyy-MM-dd');
    const total = expenses
      .filter(e => e.date >= start && e.date <= end)
      .reduce((s, e) => s + (e.amount || 0), 0);
    return { month: format(d, 'MMM'), total };
  });

  // Category breakdown (current month)
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd');
  const monthExpenses = expenses.filter(e => e.date >= monthStart && e.date <= monthEnd);

  const categoryData = Object.entries(
    monthExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + (e.amount || 0);
      return acc;
    }, {})
  )
    .map(([cat, total]) => ({
      name: CATEGORIES[cat]?.label || cat,
      value: total,
      emoji: CATEGORIES[cat]?.emoji || '📦',
      category: cat,
    }))
    .sort((a, b) => b.value - a.value);

  const totalThisMonth = monthExpenses.reduce((s, e) => s + (e.amount || 0), 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-lg text-xs">
          <p className="font-semibold text-foreground">{label}</p>
          <p className="text-primary">{formatCurrency(payload[0].value, prefs.currency)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background pb-4">
        {/* Header */}
        <div className="px-4 pt-12 pb-4">
          <h1 className="text-xl font-heading font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Your spending overview</p>
        </div>

        {/* Tabs */}
        <div className="mx-4 mb-6">
          <div className="flex bg-muted rounded-2xl p-1 gap-1">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'Weekly' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 space-y-4">
            <div className="bg-card rounded-2xl p-4 border border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">Daily Spending (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyData} barSize={28}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#78909C' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {weeklyData.map((entry, index) => (
                      <Cell key={index} fill={entry.total === Math.max(...weeklyData.map(d => d.total)) ? '#4DB6AC' : '#B2DFDB'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Avg/Day', value: weeklyData.reduce((s, d) => s + d.total, 0) / 7 },
                { label: 'Highest', value: Math.max(...weeklyData.map(d => d.total)) },
                { label: 'Total', value: weeklyData.reduce((s, d) => s + d.total, 0) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-card border border-border rounded-2xl p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  <p className="text-sm font-bold text-foreground">{formatCurrency(value, prefs.currency)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'Monthly' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 space-y-4">
            <div className="bg-card rounded-2xl p-4 border border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Trend (6 Months)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78909C' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="total" stroke="#4DB6AC" strokeWidth={3} dot={{ fill: '#4DB6AC', r: 5 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {monthlyData.map(({ month, total }) => (
                <div key={month} className="bg-card border border-border rounded-2xl p-3.5 flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{month}</span>
                  <span className="text-sm font-bold text-primary">{formatCurrency(total, prefs.currency)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'Categories' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 space-y-4">
            {categoryData.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-8 text-center">
                <span className="text-4xl">📊</span>
                <p className="text-muted-foreground text-sm mt-3">No expenses this month</p>
              </div>
            ) : (
              <>
                <div className="bg-card rounded-2xl p-4 border border-border">
                  <h3 className="text-sm font-semibold text-foreground mb-4">Category Breakdown</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((_, index) => (
                          <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value, prefs.currency)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2">
                  {categoryData.map(({ name, value, emoji, category }, i) => (
                    <div key={category} className="bg-card border border-border rounded-2xl p-3.5 flex items-center gap-3">
                      <div className={`w-9 h-9 ${CATEGORIES[category]?.bg || 'bg-muted'} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        <span className="text-lg">{emoji}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-foreground">{name}</span>
                          <span className="text-sm font-bold text-foreground">{formatCurrency(value, prefs.currency)}</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${totalThisMonth > 0 ? (value / totalThisMonth) * 100 : 0}%`,
                              backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}