import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Info, LayoutDashboard, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import AboutModal from './AboutModal';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { authenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [aboutOpen, setAboutOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isPromptsRoute = location.pathname.startsWith('/prompts');
  const isToolsRoute = !isAdminRoute && !isPromptsRoute;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#7C7E8B]/20 bg-white transition-colors dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="group flex items-center gap-2.5 text-[#2B2D38] transition-opacity hover:opacity-90 dark:text-white"
          >
            <BrandLogo className="h-7 w-7 shrink-0 shadow-xs" />
            <span className="text-sm font-semibold tracking-tight">My Tools Hub</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
            <Link
              to="/"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                isToolsRoute
                  ? 'bg-[#F5F6F8] text-[#2B2D38] dark:bg-slate-800 dark:text-white'
                  : 'text-[#7C7E8B] hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Directory</span>
            </Link>

            <Link
              to="/prompts"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                isPromptsRoute
                  ? 'bg-[#F5F6F8] text-[#2B2D38] dark:bg-slate-800 dark:text-white'
                  : 'text-[#7C7E8B] hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Prompt Tools</span>
            </Link>

            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#7C7E8B] transition-colors hover:bg-[#F5F6F8] hover:text-[#2B2D38] sm:px-3 sm:text-sm dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Info className="h-3.5 w-3.5" />
              <span>About</span>
            </button>

            {authenticated ? (
              <>
                <Link
                  to="/admin"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                    isAdminRoute
                      ? 'bg-[#1982D8]/10 text-[#1478CE] ring-1 ring-[#1982D8]/25 dark:bg-[#1982D8]/20 dark:text-[#60A5FA] dark:ring-[#1982D8]/40'
                      : 'text-[#7C7E8B] hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Console</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out of admin console"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#7C7E8B]/30 bg-white px-2.5 py-1.5 text-xs font-medium text-[#2B2D38] transition-colors hover:bg-[#F5F6F8] focus:outline-none focus:ring-2 focus:ring-[#1982D8] sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#7C7E8B] dark:text-slate-400" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <Link
                to="/admin/login"
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                  isAdminRoute
                    ? 'bg-[#1982D8]/10 text-[#1478CE] ring-1 ring-[#1982D8]/25 dark:bg-[#1982D8]/20 dark:text-[#60A5FA] dark:ring-[#1982D8]/40'
                    : 'text-[#7C7E8B] hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}

            <div className="mx-0.5 h-4 w-px bg-[#7C7E8B]/25 dark:bg-slate-700" aria-hidden="true" />

            <ThemeToggle />
          </nav>
        </div>
      </header>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
