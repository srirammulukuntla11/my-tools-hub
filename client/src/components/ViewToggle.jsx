import { LayoutGrid, List } from 'lucide-react';

export default function ViewToggle({ view, onChange }) {
  return (
    <div
      role="group"
      aria-label="Layout view"
      className="inline-flex items-center rounded-xl border border-[#7C7E8B]/30 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
    >
      <button
        type="button"
        onClick={() => onChange('card')}
        aria-pressed={view === 'card'}
        aria-label="Card layout"
        title="Grid view"
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1982D8] ${
          view === 'card'
            ? 'bg-[#1982D8] text-white shadow-2xs'
            : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        <span>Grid</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('list')}
        aria-pressed={view === 'list'}
        aria-label="List layout"
        title="List view"
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1982D8] ${
          view === 'list'
            ? 'bg-[#1982D8] text-white shadow-2xs'
            : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        <List className="h-3.5 w-3.5" />
        <span>List</span>
      </button>
    </div>
  );
}
