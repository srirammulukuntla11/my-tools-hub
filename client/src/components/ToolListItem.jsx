import { ArrowUpRight, Info } from 'lucide-react';
import { CATEGORY_META } from '../constants/categories';

export default function ToolListItem({ tool, onViewDetails }) {
  const meta = CATEGORY_META[tool.category] || CATEGORY_META.Other;
  const CategoryIcon = meta.icon;

  return (
    <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#7C7E8B]/25 bg-white p-4 shadow-xs transition-all hover:border-[#1982D8] hover:shadow-md sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#2998E8]">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {tool.logoUrl ? (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800">
            <img
              src={tool.logoUrl}
              alt={`${tool.name} logo`}
              className="h-full w-full object-contain p-1"
            />
          </div>
        ) : (
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.iconBg}`}
          >
            <CategoryIcon className="h-4 w-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold tracking-tight text-[#2B2D38] transition-colors group-hover:text-[#1982D8] sm:text-base dark:text-white dark:group-hover:text-[#60A5FA]">
            {tool.name}
          </h2>
          <p className="mt-1 whitespace-pre-line break-words text-sm text-[#7C7E8B] dark:text-slate-300">
            {tool.description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onViewDetails?.(tool)}
          aria-label={`View details for ${tool.name}`}
          title="View all details"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] text-[#7C7E8B] transition-colors hover:border-[#1982D8] hover:bg-[#1982D8]/10 hover:text-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-[#2998E8] dark:hover:text-[#60A5FA]"
        >
          <Info className="h-4 w-4" />
        </button>

        <a
          href={tool.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1982D8] px-3.5 py-1.5 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-[#1478CE] focus:outline-none focus:ring-2 focus:ring-[#1982D8]"
        >
          <span>Launch</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
