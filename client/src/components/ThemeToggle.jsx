import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#7C7E8B]/30 bg-white text-[#7C7E8B] transition-colors hover:border-[#1982D8] hover:text-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#2998E8] dark:hover:text-white"
    >
      {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
    </button>
  );
}
