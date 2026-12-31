import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowUpDown, ChevronDown, FolderOpen, Layers, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { PROMPT_CATEGORIES, PROMPT_CATEGORY_META, TOOL_CATEGORIES } from '../constants/categories';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ViewToggle from '../components/ViewToggle';
import ToolCard from '../components/ToolCard';
import ToolListItem from '../components/ToolListItem';
import ToolDetailsModal from '../components/ToolDetailsModal';
import PromptCard from '../components/PromptCard';
import PromptListItem from '../components/PromptListItem';
import PromptDetailModal from '../components/PromptDetailModal';

export default function Home() {
  const [activeTab, setActiveTab] = useState('tools');
  const [tools, setTools] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [view, setView] = useState('card');
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedPrompt, setSelectedPrompt] = useState(null);

  const searchInputRef = useRef(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [toolsData, promptsData] = await Promise.all([
        api.getPublicTools(),
        api.getPublicPrompts(),
      ]);
      setTools(toolsData.tools || []);
      setPrompts(promptsData.prompts || []);
    } catch (err) {
      setError(err.message || 'Failed to load directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Global keyboard shortcut: Ctrl+K / Cmd+K or '/' focuses search
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (search) {
          setSearch('');
        } else {
          searchInputRef.current?.blur();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [search]);

  const categoryCounts = useMemo(() => {
    const counts = { All: tools.length };
    for (const cat of TOOL_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const tool of tools) {
      const cat = tool.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [tools]);

  const promptCategoryCounts = useMemo(() => {
    const counts = { All: prompts.length };
    for (const cat of PROMPT_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const p of prompts) {
      const cat = p.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [prompts]);

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = tools.filter((tool) => {
      const matchesCategory =
        selectedCategory === 'All' || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        (tool.category && tool.category.toLowerCase().includes(query))
      );
    });

    if (sortBy === 'az') {
      return [...result].sort((a, b) => a.name.localeCompare(b.name));
    }
    return result;
  }, [tools, search, selectedCategory, sortBy]);

  const filteredPrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = prompts.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.howToUse.toLowerCase().includes(query) ||
        (p.category && p.category.toLowerCase().includes(query))
      );
    });

    if (sortBy === 'az') {
      return [...result].sort((a, b) => a.title.localeCompare(b.title));
    }
    return result;
  }, [prompts, search, selectedCategory, sortBy]);

  const activeItems = activeTab === 'tools' ? filteredTools : filteredPrompts;
  const totalActiveCount = activeTab === 'tools' ? tools.length : prompts.length;
  const hasFilters = Boolean(search.trim()) || selectedCategory !== 'All';

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setSelectedCategory('All');
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
  };

  return (
    <main>
      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-7">
        {/* Top Section Switcher: Tools | Prompts */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Directory section"
            className="inline-flex items-center rounded-xl border border-[#7C7E8B]/25 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tools'}
              onClick={() => handleTabSwitch('tools')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                activeTab === 'tools'
                  ? 'bg-[#1982D8] text-white shadow-xs'
                  : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Tools</span>
              {!loading && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    activeTab === 'tools'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F6F8] text-[#7C7E8B] dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {tools.length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'prompts'}
              onClick={() => handleTabSwitch('prompts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                activeTab === 'prompts'
                  ? 'bg-[#1982D8] text-white shadow-xs'
                  : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Prompts</span>
              {!loading && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    activeTab === 'prompts'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F6F8] text-[#7C7E8B] dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {prompts.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Controls Toolbar */}
        <div aria-label="Search, filter, and view options" className="mb-6 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="w-full sm:max-w-md">
                <SearchBar value={search} onChange={setSearch} inputRef={searchInputRef} />
              </div>
              {!loading && !error && totalActiveCount > 0 && (
                <CategoryFilter
                  selected={selectedCategory}
                  onSelect={setSelectedCategory}
                  counts={activeTab === 'tools' ? categoryCounts : promptCategoryCounts}
                  categories={activeTab === 'tools' ? TOOL_CATEGORIES : PROMPT_CATEGORIES}
                  metaMap={activeTab === 'tools' ? undefined : PROMPT_CATEGORY_META}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2.5 lg:justify-end">
              {!loading && !error && (
                <span className="font-mono text-xs text-[#7C7E8B] dark:text-slate-400">
                  {activeItems.length}{' '}
                  {activeTab === 'tools'
                    ? activeItems.length === 1
                      ? 'tool'
                      : 'tools'
                    : activeItems.length === 1
                      ? 'prompt'
                      : 'prompts'}
                </span>
              )}
              <div className="relative inline-flex items-center">
                <ArrowUpDown
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#7C7E8B] dark:text-slate-400"
                />
                <select
                  aria-label="Sort tools"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 appearance-none rounded-xl border border-[#7C7E8B]/30 bg-white pl-8 pr-8 text-xs font-medium leading-9 text-[#2B2D38] transition-colors focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-[#2998E8]"
                >
                  <option value="newest">Newest</option>
                  <option value="az">Name (A–Z)</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#7C7E8B] dark:text-slate-400"
                />
              </div>

              <ViewToggle view={view} onChange={setView} />
            </div>
          </div>
        </div>

        {/* Directory Results */}
        {loading ? (
          <div
            aria-label="Loading tools"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-2xl border border-[#7C7E8B]/20 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex justify-between">
                  <div className="h-10 w-10 rounded-xl bg-[#E5E7EB] dark:bg-slate-800" />
                  <div className="h-8 w-8 rounded-lg bg-[#E5E7EB] dark:bg-slate-800" />
                </div>
                <div className="h-5 w-2/3 rounded bg-[#E5E7EB] dark:bg-slate-800" />
                <div className="mt-3 h-4 w-full rounded bg-[#F1F3F5] dark:bg-slate-800/70" />
                <div className="mt-1.5 h-4 w-4/5 rounded bg-[#F1F3F5] dark:bg-slate-800/70" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center shadow-xs dark:border-rose-900/60 dark:bg-slate-900"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[#2B2D38] dark:text-white">
              Unable to load tools
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#7C7E8B] dark:text-slate-400">{error}</p>
            <button
              type="button"
              onClick={fetchAll}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1982D8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1478CE]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry connection</span>
            </button>
          </div>
        ) : activeItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#7C7E8B]/35 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F6F8] text-[#7C7E8B] dark:bg-slate-800 dark:text-slate-400">
              {activeTab === 'tools' ? (
                <FolderOpen className="h-5 w-5" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[#2B2D38] dark:text-white">
              {totalActiveCount === 0
                ? activeTab === 'tools'
                  ? 'No tools published yet'
                  : 'No prompts published yet'
                : activeTab === 'tools'
                  ? 'No matching tools found'
                  : 'No matching prompts found'}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#7C7E8B] dark:text-slate-400">
              {totalActiveCount === 0
                ? 'Published entries added from the admin console will appear here.'
                : 'Try adjusting your search query or filters.'}
            </p>
            {hasFilters && totalActiveCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl border border-[#7C7E8B]/30 bg-white px-4 py-2 text-xs font-medium text-[#2B2D38] transition-colors hover:border-[#1982D8] hover:text-[#1982D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#2998E8]"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : activeTab === 'tools' ? (
          view === 'card' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <ToolCard key={tool._id} tool={tool} onViewDetails={setSelectedTool} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTools.map((tool) => (
                <ToolListItem key={tool._id} tool={tool} onViewDetails={setSelectedTool} />
              ))}
            </div>
          )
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
      </section>

      <ToolDetailsModal tool={selectedTool} onClose={() => setSelectedTool(null)} />
      <PromptDetailModal prompt={selectedPrompt} onClose={() => setSelectedPrompt(null)} />
    </main>
  );
}
