import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Github,
  Globe,
  Layers,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { CATEGORY_META, CATEGORY_STYLES, getHostname } from '../constants/categories';
import ToolForm from '../components/ToolForm';
import AdminPromptsPanel from '../components/AdminPromptsPanel';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('tools');
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTool, setEditingTool] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchTools = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminTools();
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

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
  };

  const openAddForm = () => {
    setEditingTool(null);
    setServerErrors(null);
    setFormOpen(true);
  };

  const openEditForm = (tool) => {
    setEditingTool(tool);
    setServerErrors(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingTool(null);
    setServerErrors(null);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors(null);
    try {
      if (editingTool) {
        const { tool } = await api.updateTool(editingTool._id, payload);
        setTools((prev) => prev.map((t) => (t._id === tool._id ? tool : t)));
        showFeedback('success', `Updated "${tool.name}".`);
      } else {
        const { tool } = await api.createTool(payload);
        setTools((prev) => [tool, ...prev]);
        showFeedback('success', `Added "${tool.name}".`);
      }
      closeForm();
    } catch (err) {
      if (err.details) {
        setServerErrors(err.details);
      } else {
        showFeedback('error', err.message || 'Failed to save tool.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (tool) => {
    setBusyId(tool._id);
    try {
      const { tool: updated } = await api.togglePublish(tool._id, !tool.isPublished);
      setTools((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      showFeedback(
        'success',
        `"${updated.name}" is now ${updated.isPublished ? 'published' : 'unpublished'}.`
      );
    } catch (err) {
      showFeedback('error', err.message || 'Failed to update publish status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (tool) => {
    setBusyId(tool._id);
    try {
      await api.deleteTool(tool._id);
      setTools((prev) => prev.filter((t) => t._id !== tool._id));
      setConfirmDeleteId(null);
      showFeedback('success', `Deleted "${tool.name}".`);
    } catch (err) {
      showFeedback('error', err.message || 'Failed to delete tool.');
    } finally {
      setBusyId(null);
    }
  };

  const publishedCount = tools.filter((t) => t.isPublished).length;
  const unpublishedCount = tools.length - publishedCount;

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tools.filter((tool) => {
      if (statusFilter === 'published' && !tool.isPublished) return false;
      if (statusFilter === 'draft' && tool.isPublished) return false;
      if (!query) return true;
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        (tool.category && tool.category.toLowerCase().includes(query))
      );
    });
  }, [tools, search, statusFilter]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Console Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2B2D38] dark:text-white">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[#7C7E8B] dark:text-slate-400">
            Manage directory tools, prompt tools, and publish status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex items-center rounded-xl border border-[#7C7E8B]/25 bg-white p-1 dark:border-slate-800 dark:bg-[#111827]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tools'}
              onClick={() => setActiveTab('tools')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'tools'
                  ? 'bg-[#1982D8] text-white'
                  : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Tools</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'prompts'}
              onClick={() => setActiveTab('prompts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'prompts'
                  ? 'bg-[#1982D8] text-white'
                  : 'text-[#7C7E8B] hover:text-[#2B2D38] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Prompt Tools</span>
            </button>
          </div>

          {activeTab === 'tools' && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1982D8] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1478CE] focus:outline-none focus:ring-2 focus:ring-[#1982D8] focus:ring-offset-2 dark:focus:ring-offset-[#0B1120]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Tool</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'prompts' ? (
        <AdminPromptsPanel />
      ) : (
        <>

      {/* KPI Metric Cards */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#7C7E8B]/25 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#7C7E8B] dark:text-slate-400">Total Tools</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F6F8] text-[#7C7E8B] dark:bg-slate-800 dark:text-slate-300">
              <Layers className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#2B2D38] dark:text-white">
            {tools.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#7C7E8B]/25 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#7C7E8B] dark:text-slate-400">Published</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Eye className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#7C7E8B]/25 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#7C7E8B] dark:text-slate-400">Drafts</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <FileText className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
            {unpublishedCount}
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Status Filter Bar */}
      {!loading && !error && tools.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tools..."
              aria-label="Filter admin tools"
              className="h-9 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-xs text-zinc-900 placeholder-zinc-400 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter by publish status"
            className="inline-flex items-center rounded-xl border border-zinc-200 bg-white p-0.5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            {[
              { id: 'all', label: `All (${tools.length})` },
              { id: 'published', label: `Published (${publishedCount})` },
              { id: 'draft', label: `Drafts (${unpublishedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/60 dark:bg-rose-950/20"
        >
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={fetchTools}
            className="mt-3 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Retry
          </button>
        </div>
      ) : tools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-base font-semibold text-zinc-900 dark:text-white">No tools yet</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Click &ldquo;Add Tool&rdquo; to publish your first tool or project.
          </p>
        </div>
      ) : filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">
            No matching tools in this view
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
            }}
            className="mt-3 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#7C7E8B]/25 bg-white shadow-xs dark:border-slate-800 dark:bg-[#111827]">
          <div className="divide-y divide-[#7C7E8B]/15 dark:divide-slate-800">
            {filteredTools.map((tool) => {
              const badgeStyle = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES.Other;
              const meta = CATEGORY_META[tool.category] || CATEGORY_META.Other;
              const CategoryIcon = meta.icon;
              const hostname = getHostname(tool.liveUrl);
              const isBusy = busyId === tool._id;
              const confirmingDelete = confirmDeleteId === tool._id;

              return (
                <div
                  key={tool._id}
                  className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-zinc-50/70 sm:flex-row sm:items-center dark:hover:bg-zinc-800/30"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    {tool.logoUrl ? (
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-950">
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
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-zinc-900 sm:text-base dark:text-white">
                          {tool.name}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {tool.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            tool.isPublished
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              tool.isPublished ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          {tool.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <p className="mt-1 whitespace-pre-line break-words text-sm text-zinc-600 dark:text-zinc-400">
                        {tool.description}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                        <a
                          href={tool.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          <Globe className="h-3 w-3" />
                          <span>{hostname || 'Live URL'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {tool.githubUrl && (
                          <a
                            href={tool.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] hover:text-indigo-600 dark:hover:text-indigo-400"
                          >
                            <Github className="h-3 w-3" />
                            <span>Repository</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePublish(tool)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                    >
                      {tool.isPublished ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditForm(tool)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(tool)}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(tool._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {formOpen && (
        <ToolForm
          initialTool={editingTool}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          serverErrors={serverErrors}
        />
      )}
        </>
      )}
    </main>
  );
}
