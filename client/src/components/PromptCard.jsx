import { useState } from 'react';
import { Check, Copy, Info, Sparkles } from 'lucide-react';

export default function PromptCard({ prompt, onViewPrompt }) {
  const [copied, setCopied] = useState(false);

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
        <div className="mb-3.5 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {prompt.logoUrl ? (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={prompt.logoUrl}
                  alt={`${prompt.title} logo`}
                  className="h-full w-full object-contain p-1"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1982D8]/10 text-[#1982D8] ring-1 ring-[#1982D8]/20 dark:bg-[#1982D8]/15 dark:text-[#60A5FA]">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
            )}

            <h2 className="text-base font-semibold tracking-tight text-[#2B2D38] transition-colors group-hover:text-[#1982D8] dark:text-white dark:group-hover:text-[#60A5FA]">
              {prompt.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onViewPrompt?.(prompt)}
            aria-label={`View details and how to use ${prompt.title}`}
            title="View prompt & how to use"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#7C7E8B]/25 bg-[#F5F6F8] text-[#7C7E8B] transition-colors hover:border-[#1982D8] hover:bg-[#1982D8]/10 hover:text-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-[#2998E8] dark:hover:text-[#60A5FA]"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>

        <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#7C7E8B] dark:text-slate-300">
          {prompt.description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-[#7C7E8B]/15 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1982D8] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1478CE] focus:outline-none focus:ring-2 focus:ring-[#1982D8] focus:ring-offset-2 dark:hover:bg-[#2998E8] dark:focus:ring-offset-[#111827]"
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
