import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CATEGORIES, formatCurrency } from '@/lib/categories';
import { format } from 'date-fns';

export default function RecentExpenses({ expenses, currency }) {
  const recent = expenses?.slice(0, 5) || [];

  return (
    <div className="mx-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-heading font-semibold text-foreground">Recent Expenses</h3>
        <Link to="/analytics" className="flex items-center gap-0.5 text-xs text-primary font-medium">
          View all <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="bg-card rounded-2xl p-8 text-center border border-border">
          <span className="text-4xl">💸</span>
          <p className="text-muted-foreground text-sm mt-3">No expenses yet.</p>
          <p className="text-muted-foreground text-xs mt-1">Tap + to add your first expense.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map((expense, i) => {
            const cat = CATEGORIES[expense.category] || CATEGORIES.other;
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-card rounded-2xl p-3.5 flex items-center gap-3 border border-border"
              >
                <div className={`w-10 h-10 ${cat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <span className="text-lg">{cat.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {cat.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {expense.note || format(new Date(expense.date), 'MMM d, yyyy')}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-foreground">
                    {formatCurrency(expense.amount, currency)}
                  </p>
                  {expense.is_voice_input && (
                    <span className="text-xs text-primary">🎙️ voice</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}