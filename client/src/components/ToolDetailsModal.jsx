import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Globe, X } from 'lucide-react';
import { CATEGORY_META, getHostname } from '../constants/categories';

export default function ToolDetailsModal({ tool, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!tool) return null;

  const meta = CATEGORY_META[tool.category] || CATEGORY_META.Other;
  const CategoryIcon = meta.icon;
  const hostname = getHostname(tool.liveUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tool.liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-details-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[#7C7E8B]/30 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111827]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#7C7E8B]/15 pb-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-3.5">
            {tool.logoUrl ? (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={tool.logoUrl}
                  alt={`${tool.name} logo`}
                  className="h-full w-full object-contain p-1"
                />
              </div>
            ) : (
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.iconBg}`}
              >
                <CategoryIcon className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0">
              <h2
                id="tool-details-title"
                className="truncate text-lg font-semibold tracking-tight text-[#2B2D38] dark:text-white"
              >
                {tool.name}
              </h2>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#1982D8]/25 bg-[#1982D8]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1478CE] dark:border-[#1982D8]/40 dark:bg-[#1982D8]/20 dark:text-[#60A5FA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1982D8]" aria-hidden="true" />
                {tool.category}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-[#7C7E8B] transition-colors hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-[#7C7E8B] dark:text-slate-400">
              Description
            </h3>
            <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-[#2B2D38] dark:text-slate-200">
              {tool.description}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-[#7C7E8B] dark:text-slate-400">
              Live URL
            </h3>
            <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <a
                href={tool.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-2 font-mono text-xs text-[#1982D8] hover:underline dark:text-[#60A5FA]"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tool.liveUrl}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? 'Copied URL' : 'Copy URL'}
                title={copied ? 'Copied!' : 'Copy link'}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#7C7E8B]/25 bg-white px-2.5 py-1 text-xs font-medium text-[#7C7E8B] transition-colors hover:border-[#1982D8] hover:text-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#2998E8]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {tool.githubUrl && (
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#7C7E8B] dark:text-slate-400">
                GitHub Repository
              </h3>
              <a
                href={tool.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] px-3 py-2 font-mono text-xs text-[#2B2D38] transition-colors hover:border-[#1982D8] hover:text-[#1982D8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#2998E8] dark:hover:text-[#60A5FA]"
              >
                <Github className="h-3.5 w-3.5 shrink-0 text-[#7C7E8B] dark:text-slate-400" />
                <span className="truncate">{tool.githubUrl}</span>
              </a>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#7C7E8B]/15 pt-4 dark:border-slate-800">
          <span className="font-mono text-[11px] text-[#7C7E8B] dark:text-slate-400">
            {hostname}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#7C7E8B]/30 bg-white px-4 py-2 text-xs font-medium text-[#7C7E8B] transition-colors hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              Close
            </button>
            <a
              href={tool.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1982D8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1478CE]"
            >
              <span>Launch Tool</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
