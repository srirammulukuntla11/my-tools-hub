import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, inputRef, placeholder }) {
  return (
    <div className="relative flex-1">
      <label htmlFor="tool-search" className="sr-only">
        Search tools by name or description
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C7E8B] dark:text-slate-400"
      />
      <input
        ref={inputRef}
        id="tool-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Search your daily tools...'}
        className="h-10 w-full rounded-xl border border-[#7C7E8B]/35 bg-white pl-10 pr-20 text-sm text-[#2B2D38] placeholder-[#7C7E8B] transition-all focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-400 dark:focus:border-[#2998E8] [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="rounded-md p-1 text-[#7C7E8B] transition-colors hover:bg-[#F5F6F8] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none hidden rounded-md border border-[#7C7E8B]/25 bg-[#F5F6F8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#7C7E8B] sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ⌘K
          </kbd>
        )}
      </div>
    </div>
  );
}
