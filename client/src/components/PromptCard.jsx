import { useState } from 'react';
import { Check, Copy, Expand, Sparkles } from 'lucide-react';
import { PROMPT_CATEGORY_STYLES } from '../constants/categories';

export default function PromptCard({ prompt, onViewPrompt }) {
  const [copied, setCopied] = useState(false);
  const badgeStyle = PROMPT_CATEGORY_STYLES[prompt.category] || PROMPT_CATEGORY_STYLES.Other;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onViewPrompt?.(prompt);
    }
  };

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-[#7C7E8B]/25 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1982D8] hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#2998E8]">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1982D8]/10 text-[#1982D8] ring-1 ring-[#1982D8]/20 dark:bg-[#1982D8]/15 dark:text-[#60A5FA]">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="truncate text-base font-semibold tracking-tight text-[#2B2D38] transition-colors group-hover:text-[#1982D8] dark:text-white dark:group-hover:text-[#60A5FA]">
              {prompt.title}
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
          >
            {prompt.category}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#7C7E8B] dark:text-slate-300">
          {prompt.description}
        </p>

        <div className="mt-3.5 rounded-xl border border-[#7C7E8B]/20 bg-[#F5F6F8] p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2B2D38] dark:text-slate-300">
            How to Use
          </p>
          <p className="mt-1 line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-[#7C7E8B] dark:text-slate-400">
            {prompt.howToUse}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[#7C7E8B]/15 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1982D8] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1478CE] focus:outline-none focus:ring-2 focus:ring-[#1982D8] dark:bg-[#1982D8] dark:hover:bg-[#2998E8]"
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

        <button
          type="button"
          onClick={() => onViewPrompt?.(prompt)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#7C7E8B]/25 bg-white px-3 py-2 text-xs font-medium text-[#2B2D38] transition-colors hover:bg-[#F5F6F8] focus:outline-none focus:ring-2 focus:ring-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Expand className="h-3.5 w-3.5" />
          <span>View</span>
        </button>
      </div>
    </article>
  );
}
