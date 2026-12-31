import { useState } from 'react';
import { Check, Copy, Expand } from 'lucide-react';
import { PROMPT_CATEGORY_STYLES } from '../constants/categories';

export default function PromptListItem({ prompt, onViewPrompt }) {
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
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-[#7C7E8B]/25 bg-white p-4 transition-colors hover:border-[#1982D8] sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#2998E8]">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#2B2D38] dark:text-white">
            {prompt.title}
          </h2>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
          >
            {prompt.category}
          </span>
        </div>
        <p className="mt-1 text-sm text-[#7C7E8B] dark:text-slate-300">{prompt.description}</p>
        <p className="mt-1.5 line-clamp-1 text-xs text-[#7C7E8B] dark:text-slate-400">
          <span className="font-semibold text-[#2B2D38] dark:text-slate-200">How to Use: </span>
          {prompt.howToUse}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onViewPrompt?.(prompt)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#7C7E8B]/25 bg-white px-3 py-2 text-xs font-medium text-[#2B2D38] transition-colors hover:bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Expand className="h-3.5 w-3.5" />
          <span>View</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1982D8] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1478CE] dark:hover:bg-[#2998E8]"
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
    </article>
  );
}
