import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import SearchBar from '../components/SearchBar';
import ViewToggle from '../components/ViewToggle';
import PromptCard from '../components/PromptCard';
import PromptListItem from '../components/PromptListItem';
import PromptDetailModal from '../components/PromptDetailModal';

export default function Prompts() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [view, setView] = useState('card');
  const [selectedPrompt, setSelectedPrompt] = useState(null);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getPublicPrompts();
      setPrompts(data.prompts || []);
    } catch (err) {
      setError(err.message || 'Failed to load prompt tools.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  const filteredPrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return prompts;
    return prompts.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.howToUse.toLowerCase().includes(query)
    );
  }, [prompts, search]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#2B2D38] sm:text-3xl dark:text-white">
          Prompt Tools
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#7C7E8B] sm:text-base dark:text-slate-400">
          Reusable AI prompt workflows with clear step-by-step usage instructions and one-click copy.
        </p>
      </section>

      <section aria-label="Search and view options" className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar value={search} onChange={setSearch} />
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {!loading && !error && (
              <span className="text-xs font-medium text-[#7C7E8B] dark:text-slate-400">
                {filteredPrompts.length} {filteredPrompts.length === 1 ? 'prompt' : 'prompts'}
              </span>
            )}
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-56 animate-pulse rounded-2xl border border-[#7C7E8B]/20 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center dark:border-rose-900/60 dark:bg-rose-950/20"
        >
          <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            Unable to load prompt tools
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={fetchPrompts}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try again</span>
          </button>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#7C7E8B]/30 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-[#111827]/60">
          <Sparkles className="h-9 w-9 text-[#7C7E8B] dark:text-slate-500" />
          <h2 className="mt-3 text-base font-semibold text-[#2B2D38] dark:text-white">
            {prompts.length === 0 ? 'No prompt tools published yet' : 'No matching prompts found'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#7C7E8B] dark:text-slate-400">
            {prompts.length === 0
              ? 'Published prompt tools added from the admin console will appear here.'
              : 'Try adjusting your search query.'}
          </p>
          {search.trim() && prompts.length > 0 && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-4 rounded-lg border border-[#7C7E8B]/25 bg-white px-3.5 py-2 text-xs font-medium text-[#2B2D38] hover:bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Clear search
            </button>
          )}
        </div>
      ) : view === 'card' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPrompts.map((prompt) => (
            <PromptCard
              key={prompt._id}
              prompt={prompt}
              onViewPrompt={setSelectedPrompt}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPrompts.map((prompt) => (
            <PromptListItem
              key={prompt._id}
              prompt={prompt}
              onViewPrompt={setSelectedPrompt}
            />
          ))}
        </div>
      )}

      <PromptDetailModal prompt={selectedPrompt} onClose={() => setSelectedPrompt(null)} />
    </main>
  );
}
