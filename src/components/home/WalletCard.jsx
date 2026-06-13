import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/categories';

export default function WalletCard({ totalSpent, budget, currency, monthLabel }) {
  const remaining = (budget || 0) - totalSpent;
  const percentage = budget > 0 ? Math.min((totalSpent / budget) * 100, 100) : 0;
  const isOverBudget = remaining < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-4 rounded-3xl overflow-hidden shadow-lg"
      style={{
        background: 'linear-gradient(135deg, #4DB6AC 0%, #26A69A 50%, #1a8f85 100%)'
      }}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">
              {monthLabel} Spending
            </p>
            <h2 className="text-4xl font-display font-bold text-white mt-1">
              {formatCurrency(totalSpent, currency)}
            </h2>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Budget progress */}
        {budget > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-white/70 mb-2">
              <span>Budget used</span>
              <span>{Math.round(percentage)}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className={`h-full rounded-full ${isOverBudget ? 'bg-red-300' : 'bg-white'}`}
              />
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingDown className="w-3.5 h-3.5 text-white/70" />
              <span className="text-white/70 text-xs">Monthly Budget</span>
            </div>
            <p className="text-white font-semibold text-sm">
              {budget > 0 ? formatCurrency(budget, currency) : 'Not set'}
            </p>
          </div>
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-white/70" />
              <span className="text-white/70 text-xs">Remaining</span>
            </div>
            <p className={`font-semibold text-sm ${isOverBudget ? 'text-red-300' : 'text-white'}`}>
              {budget > 0 ? formatCurrency(Math.abs(remaining), currency) : '—'}
              {isOverBudget && budget > 0 && <span className="text-xs ml-1">over</span>}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}