import { TOOL_CATEGORIES } from '../constants/categories';

export default function CategoryFilter({ selected, onSelect }) {
  const options = ['All', ...TOOL_CATEGORIES];

  return (
    <div
      role="group"
      aria-label="Filter tools by category"
      className="flex flex-wrap items-center gap-2"
    >
      {options.map((category) => {
        const isActive = selected === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isActive}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isActive
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
