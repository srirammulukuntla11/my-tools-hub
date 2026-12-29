import { ExternalLink, Github, Wrench } from 'lucide-react';
import { CATEGORY_STYLES } from '../constants/categories';

export default function ToolCard({ tool }) {
  const badgeStyle = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES.Other;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-indigo-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-indigo-400">
            <Wrench className="h-4 w-4" />
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
          >
            {tool.category}
          </span>
        </div>

        <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          {tool.name}
        </h2>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <a
          href={tool.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus:ring-offset-slate-900"
        >
          <span>Open Tool</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        {tool.githubUrl && (
          <a
            href={tool.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${tool.name} on GitHub`}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
        )}
      </div>
    </article>
  );
}
