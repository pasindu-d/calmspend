const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';

import { CATEGORIES, formatCurrency } from '@/lib/categories';

export default function AIInsightCard({ expenses, currency }) {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);

  const generateInsight = async () => {
    if (!expenses || expenses.length === 0) {
      setInsight('Start adding expenses to get AI-powered insights about your spending habits!');
      return;
    }
    setLoading(true);
    const summary = expenses.slice(0, 30).map(e =>
      `${e.category}: ${formatCurrency(e.amount, currency)} on ${e.date}`
    ).join(', ');
    const result = await db.integrations.Core.InvokeLLM({
      prompt: `You are a friendly financial assistant. Based on these recent expenses: ${summary}. Give ONE short (1-2 sentence) personalized financial insight or tip. Be warm, specific, and actionable. Don't use markdown. Start with an emoji.`,
    });
    setInsight(result);
    setLoading(false);
  };

  useEffect(() => {
    if (expenses?.length > 0) generateInsight();
    else setInsight('Start adding expenses to get AI-powered insights about your spending habits! 💡');
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mx-4 bg-gradient-to-br from-primary/10 to-accent rounded-2xl p-4 border border-primary/20"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary/20 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm font-semibold text-foreground">AI Insight</span>
        </div>
        <button
          onClick={generateInsight}
          disabled={loading}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <p className="text-sm text-foreground/80 leading-relaxed min-h-[40px]">
        {loading ? (
          <span className="text-muted-foreground">Analyzing your spending...</span>
        ) : insight}
      </p>
    </motion.div>
  );
}