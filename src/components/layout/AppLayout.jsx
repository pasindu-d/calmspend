import { Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, BarChart2, Target, MessageCircle, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/analytics', icon: BarChart2, label: 'Analytics' },
  { path: '/add-expense', icon: PlusCircle, label: 'Add', special: true },
  { path: '/budget', icon: Target, label: 'Budget' },
  { path: '/assistant', icon: MessageCircle, label: 'AI' },
];

export default function AppLayout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative">
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card/95 backdrop-blur-xl border-t border-border z-50">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ path, icon: Icon, label, special }) => {
            const isActive = location.pathname === path;
            if (special) {
              return (
                <Link key={path} to={path} className="flex flex-col items-center -mt-6">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all",
                    isActive
                      ? "bg-primary scale-110"
                      : "bg-primary"
                  )}>
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <span className="text-[10px] mt-1 font-medium text-muted-foreground">{label}</span>
                </Link>
              );
            }
            return (
              <Link key={path} to={path} className="flex flex-col items-center gap-0.5 px-3 py-1">
                <Icon className={cn(
                  "w-5 h-5 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>{label}</span>
                {isActive && (
                  <div className="w-1 h-1 rounded-full bg-primary mt-0.5" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}