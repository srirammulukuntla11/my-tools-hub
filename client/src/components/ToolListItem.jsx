import { ExternalLink, Github } from 'lucide-react';
import { CATEGORY_STYLES } from '../constants/categories';

export default function ToolListItem({ tool }) {
  const badgeStyle = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES.Other;

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            {tool.name}
          </h2>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
          >
            {tool.category}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{tool.description}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {tool.githubUrl && (
          <a
            href={tool.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${tool.name} on GitHub`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
        )}
        <a
          href={tool.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          <span>Open Tool</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
