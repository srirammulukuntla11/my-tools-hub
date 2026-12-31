import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { PROMPT_CATEGORY_STYLES } from '../constants/categories';
import PromptForm from './PromptForm';

export default function AdminPromptsPanel() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminPrompts();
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

  const showFeedback = (type, message) => setFeedback({ type, message });

  const openAddForm = () => {
    setEditingPrompt(null);
    setServerErrors(null);
    setFormOpen(true);
  };

  const openEditForm = (prompt) => {
    setEditingPrompt(prompt);
    setServerErrors(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingPrompt(null);
    setServerErrors(null);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors(null);
    try {
      if (editingPrompt) {
        const { prompt } = await api.updatePrompt(editingPrompt._id, payload);
        setPrompts((prev) => prev.map((p) => (p._id === prompt._id ? prompt : p)));
        showFeedback('success', `Updated "${prompt.title}".`);
      } else {
        const { prompt } = await api.createPrompt(payload);
        setPrompts((prev) => [prompt, ...prev]);
        showFeedback('success', `Added "${prompt.title}".`);
      }
      closeForm();
    } catch (err) {
      if (err.details) {
        setServerErrors(err.details);
      } else {
        showFeedback('error', err.message || 'Failed to save prompt tool.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (prompt) => {
    setBusyId(prompt._id);
    try {
      const { prompt: updated } = await api.togglePublishPrompt(prompt._id, !prompt.isPublished);
      setPrompts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      showFeedback(
        'success',
        `"${updated.title}" is now ${updated.isPublished ? 'published' : 'unpublished'}.`
      );
    } catch (err) {
      showFeedback('error', err.message || 'Failed to update publish status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (prompt) => {
    setBusyId(prompt._id);
    try {
      await api.deletePrompt(prompt._id);
      setPrompts((prev) => prev.filter((p) => p._id !== prompt._id));
      setConfirmDeleteId(null);
      showFeedback('success', `Deleted "${prompt.title}".`);
    } catch (err) {
      showFeedback('error', err.message || 'Failed to delete prompt tool.');
    } finally {
      setBusyId(null);
    }
  };

  const publishedCount = prompts.filter((p) => p.isPublished).length;
  const unpublishedCount = prompts.length - publishedCount;

  const filteredPrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return prompts.filter((p) => {
      if (statusFilter === 'published' && !p.isPublished) return false;
      if (statusFilter === 'draft' && p.isPublished) return false;
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.howToUse.toLowerCase().includes(query)
      );
    });
  }, [prompts, search, statusFilter]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#7C7E8B]/25 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#7C7E8B] dark:text-slate-400">
                Total Prompts
              </p>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F6F8] text-[#7C7E8B] dark:bg-slate-800 dark:text-slate-300">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#2B2D38] dark:text-white">
              {prompts.length}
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

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl bg-[#1982D8] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1478CE] focus:outline-none focus:ring-2 focus:ring-[#1982D8] sm:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>Add Prompt Tool</span>
        </button>
      </div>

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

      {!loading && !error && prompts.length > 0 && (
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
              placeholder="Filter prompt tools..."
              aria-label="Filter admin prompt tools"
              className="h-9 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-xs text-zinc-900 placeholder-zinc-400 shadow-2xs focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
            {[
              { id: 'all', label: `All (${prompts.length})` },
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
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/60 dark:bg-rose-950/20"
        >
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={fetchPrompts}
            className="mt-3 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Retry
          </button>
        </div>
      ) : filteredPrompts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-base font-medium text-slate-900 dark:text-white">
            {prompts.length === 0 ? 'No prompt tools yet' : 'No matching prompt tools'}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {prompts.length === 0
              ? 'Click "Add Prompt Tool" to add your first reusable prompt with usage instructions.'
              : 'Try adjusting your filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPrompts.map((prompt) => {
            const badgeStyle =
              PROMPT_CATEGORY_STYLES[prompt.category] || PROMPT_CATEGORY_STYLES.Other;
            const isBusy = busyId === prompt._id;
            const confirmingDelete = confirmDeleteId === prompt._id;

            return (
              <div
                key={prompt._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#7C7E8B]/25 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111827]"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {prompt.logoUrl ? (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#7C7E8B]/25 bg-[#F5F6F8] dark:border-slate-700 dark:bg-slate-800">
                      <img
                        src={prompt.logoUrl}
                        alt={`${prompt.title} logo`}
                        className="h-full w-full object-contain p-1"
                      />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1982D8]/10 text-[#1982D8] dark:bg-[#1982D8]/15 dark:text-[#60A5FA]">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[#2B2D38] dark:text-white">
                        {prompt.title}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
                      >
                        {prompt.category}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          prompt.isPublished
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {prompt.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#7C7E8B] dark:text-slate-300">
                      {prompt.description}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#7C7E8B] dark:text-slate-400">
                      <span className="font-semibold text-[#2B2D38] dark:text-slate-200">
                        How to Use:{' '}
                      </span>
                      {prompt.howToUse}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublish(prompt)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {prompt.isPublished ? (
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
                    onClick={() => openEditForm(prompt)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  {confirmingDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(prompt)}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(prompt._id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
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
      )}

      {formOpen && (
        <PromptForm
          initialPrompt={editingPrompt}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          serverErrors={serverErrors}
        />
      )}
    </div>
  );
}
