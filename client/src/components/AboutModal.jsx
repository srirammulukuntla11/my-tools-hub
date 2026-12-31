import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function AboutModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#7C7E8B]/30 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111827]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#7C7E8B]/15 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-9 w-9 shrink-0 shadow-xs" />
            <div>
              <h2
                id="about-modal-title"
                className="text-base font-semibold tracking-tight text-[#2B2D38] dark:text-white"
              >
                About My Tools Hub
              </h2>
              <p className="text-xs text-[#7C7E8B] dark:text-slate-400">
                Tools &amp; Prompts built to solve real daily problems
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="rounded-lg p-1.5 text-[#7C7E8B] transition-colors hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#7C7E8B] dark:text-slate-300">
          <p>
            Every tool and prompt here started with a problem I faced in my day-to-day work. I
            built these tools and crafted reusable AI prompts on my own to solve those problems—and
            kept everything in one place, organized for fast, easy access.
          </p>
          <p>
            If any of these tools or prompts help your workflow too, feel free to open, copy, and
            use them.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#7C7E8B]/20 bg-[#F5F6F8] p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7C7E8B] dark:text-slate-400">
              Created by
            </p>
            <p className="text-sm font-semibold text-[#2B2D38] dark:text-white">
              Sriram Mulukuntla
            </p>
          </div>

          <a
            href="https://www.linkedin.com/in/sriram011/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1982D8] px-3.5 py-2 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-[#1478CE]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
            >
              <rect width="24" height="24" rx="4" fill="#FFFFFF" />
              <path
                fill="#0A66C2"
                d="M7.5 18.5H5V9.8h2.5v8.7zM6.25 8.75a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9zM19 18.5h-2.5v-4.3c0-1.03-.02-2.35-1.43-2.35-1.43 0-1.65 1.12-1.65 2.28v4.37H11V9.8h2.4v1.19h.03c.33-.63 1.15-1.3 2.37-1.3 2.54 0 3.2 1.67 3.2 3.84v4.97z"
              />
            </svg>
            <span>Connect</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
