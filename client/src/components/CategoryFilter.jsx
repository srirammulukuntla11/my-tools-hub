import { CATEGORY_META, TOOL_CATEGORIES } from '../constants/categories';

export default function CategoryFilter({
  selected,
  onSelect,
  counts = {},
  categories = TOOL_CATEGORIES,
  metaMap = CATEGORY_META,
}) {
  const customCategories = Object.keys(counts).filter(
    (cat) => cat !== 'All' && !categories.includes(cat) && (counts[cat] ?? 0) > 0
  );
  const activeCategories = [
    ...categories.filter((cat) => (counts[cat] ?? 0) > 0),
    ...customCategories.sort((a, b) => a.localeCompare(b)),
  ];

  if (activeCategories.length === 0) {
    return null;
  }

  const options = ['All', ...activeCategories];

  return (
    <div
      role="group"
      aria-label="Filter tools by category"
      className="flex flex-wrap items-center gap-1.5"
    >
      {options.map((category) => {
        const isActive = selected === category;
        const count = counts[category] ?? 0;
        const meta = metaMap[category] || (category !== 'All' ? CATEGORY_META.Other : null);

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isActive}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#1982D8] ${
              isActive
                ? 'border-[#1982D8] bg-[#1982D8] text-white shadow-2xs'
                : 'border-[#7C7E8B]/30 bg-white text-[#7C7E8B] hover:border-[#1982D8] hover:text-[#1982D8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#2998E8] dark:hover:text-[#60A5FA]'
            }`}
          >
            {meta && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-white' : meta.dot}`}
                aria-hidden="true"
              />
            )}
            <span>{category}</span>
            {typeof counts[category] === 'number' && (
              <span
                className={`font-mono text-[10px] ${
                  isActive ? 'text-white/85' : 'text-[#7C7E8B]/80 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
