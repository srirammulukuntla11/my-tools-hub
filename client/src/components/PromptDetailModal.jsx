import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { PROMPT_CATEGORY_STYLES } from '../constants/categories';

export default function PromptDetailModal({ prompt, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!prompt) return null;

  const badgeStyle = PROMPT_CATEGORY_STYLES[prompt.category] || PROMPT_CATEGORY_STYLES.Other;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#7C7E8B]/25 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {prompt.logoUrl && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={prompt.logoUrl}
                  alt={`${prompt.title} logo`}
                  className="h-full w-full object-contain p-1"
                />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="prompt-modal-title"
                  className="text-lg font-bold text-[#2B2D38] dark:text-white"
                >
                  {prompt.title}
                </h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
                >
                  {prompt.category}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#7C7E8B] dark:text-slate-300">
                {prompt.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close prompt details"
            className="rounded-lg p-1.5 text-[#7C7E8B] hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-[#7C7E8B]/20 bg-[#F5F6F8] p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2B2D38] dark:text-slate-200">
            How to Use
          </h3>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#7C7E8B] dark:text-slate-300">
            {prompt.howToUse}
          </p>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2B2D38] dark:text-slate-200">
              Prompt Template
            </h3>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1982D8] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1478CE] dark:hover:bg-[#2998E8]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Prompt</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#7C7E8B]/20 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800">
            {prompt.promptText}
          </pre>
        </div>
      </div>
    </div>
  );
}
