import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, FolderOpen, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ViewToggle from '../components/ViewToggle';
import ToolCard from '../components/ToolCard';
import ToolListItem from '../components/ToolListItem';

export default function Home() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('card');

  const fetchTools = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getPublicTools();
      setTools(data.tools || []);
    } catch (err) {
      setError(err.message || 'Failed to load tools.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTools();
  }, [fetchTools]);

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = category === 'All' || tool.category === category;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
      );
    });
  }, [tools, search, category]);

  const hasFilters = Boolean(search.trim()) || category !== 'All';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Tools &amp; Projects Directory
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
          A curated collection of developer utilities, AI agents, automations, and web
          applications for quick daily access.
        </p>
      </section>

      <section aria-label="Search and filters" className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar value={search} onChange={setSearch} />
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {!loading && !error && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}
              </span>
            )}
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>

        <CategoryFilter selected={category} onSelect={setCategory} />
      </section>

      {loading ? (
        <div
          aria-label="Loading tools"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex justify-between">
                <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-2 h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-1.5 h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center dark:border-rose-900/60 dark:bg-rose-950/20"
        >
          <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            Unable to load tools
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={fetchTools}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try again</span>
          </button>
        </div>
      ) : filteredTools.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <FolderOpen className="h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            {tools.length === 0
              ? 'No tools published yet'
              : 'No matching tools found'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {tools.length === 0
              ? 'Published tools added from the admin dashboard will appear here.'
              : 'Try adjusting your search query or selecting a different category.'}
          </p>
          {hasFilters && tools.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : view === 'card' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool._id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTools.map((tool) => (
            <ToolListItem key={tool._id} tool={tool} />
          ))}
        </div>
      )}
    </main>
  );
}
