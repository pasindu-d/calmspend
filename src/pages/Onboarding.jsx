import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserPrefs } from '@/lib/useUserPrefs';

const slides = [
  {
    emoji: '📊',
    title: 'Track every expense effortlessly',
    description: 'Log your daily spending in seconds. Keep full control of where your money goes — beautifully organized.',
    gradient: 'from-teal-400 to-cyan-500',
  },
  {
    emoji: '🎙️',
    title: 'Speak naturally with AI voice input',
    description: 'Just say "Spent $25 on lunch today" and our AI instantly logs the expense — no typing needed.',
    gradient: 'from-purple-400 to-pink-500',
  },
  {
    emoji: '🧠',
    title: 'Get intelligent financial insights',
    description: 'AI-powered analytics reveal your spending patterns and help you save smarter every month.',
    gradient: 'from-orange-400 to-rose-500',
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();
  const { updatePrefs } = useUserPrefs();

  const handleNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      updatePrefs({ onboardingDone: true, trialStarted: new Date().toISOString() });
      navigate('/login');
    }
  };

  const handleSkip = () => {
    updatePrefs({ onboardingDone: true, trialStarted: new Date().toISOString() });
    navigate('/login');
  };

  const slide = slides[current];

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto">
      {/* Skip button */}
      <div className="flex justify-end p-6">
        <button onClick={handleSkip} className="text-sm text-muted-foreground font-medium">
          Skip
        </button>
      </div>

      {/* Slide content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-8 text-center"
          >
            {/* Illustration */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className={`w-36 h-36 rounded-3xl bg-gradient-to-br ${slide.gradient} flex items-center justify-center shadow-xl`}
            >
              <span className="text-6xl">{slide.emoji}</span>
            </motion.div>

            <div className="space-y-4">
              <h2 className="text-2xl font-heading font-bold text-foreground leading-tight">
                {slide.title}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                {slide.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom controls */}
      <div className="px-8 pb-12 flex flex-col gap-6">
        {/* Dots */}
        <div className="flex justify-center gap-2">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}>
              <motion.div
                animate={{ width: i === current ? 24 : 8 }}
                transition={{ duration: 0.3 }}
                className={`h-2 rounded-full transition-colors ${
                  i === current ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              />
            </button>
          ))}
        </div>

        <Button
          onClick={handleNext}
          className="w-full h-14 rounded-2xl text-base font-semibold"
        >
          {current < slides.length - 1 ? (
            <>Continue <ChevronRight className="w-5 h-5 ml-1" /></>
          ) : (
            'Get Started 🚀'
          )}
        </Button>
      </div>
    </div>
  );
}