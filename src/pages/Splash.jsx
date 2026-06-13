import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUserPrefs } from '@/lib/useUserPrefs';

export default function Splash() {
  const navigate = useNavigate();
  const { prefs } = useUserPrefs();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!prefs.onboardingDone) {
        navigate('/onboarding');
      } else {
        navigate('/');
      }
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate, prefs.onboardingDone]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #4DB6AC 0%, #26A69A 40%, #1a8f85 100%)'
      }}>
      {/* Decorative circles */}
      <div className="absolute top-[-80px] right-[-80px] w-64 h-64 rounded-full bg-white/10" />
      <div className="absolute bottom-[-60px] left-[-60px] w-48 h-48 rounded-full bg-white/10" />
      <div className="absolute top-1/3 left-[-40px] w-24 h-24 rounded-full bg-white/5" />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="flex flex-col items-center gap-6"
      >
        {/* Logo */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="w-28 h-28 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-2xl border border-white/30"
        >
          <span className="text-5xl">💸</span>
        </motion.div>

        {/* App name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-4xl font-display font-bold text-white tracking-tight">
            CalmSpend
          </h1>
          <p className="text-white/80 text-sm font-medium mt-1 tracking-widest uppercase">
            AI Expense Tracker
          </p>
        </motion.div>

        {/* Slogan */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="text-white/90 text-lg font-light text-center px-8"
        >
          "Track Smarter. Live Better."
        </motion.p>
      </motion.div>

      {/* Loading dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-16 flex gap-2"
      >
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            className="w-2 h-2 rounded-full bg-white/60"
          />
        ))}
      </motion.div>
    </div>
  );
}