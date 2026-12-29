import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Github,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { CATEGORY_STYLES } from '../constants/categories';
import ToolForm from '../components/ToolForm';

export default function AdminDashboard() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage your tools and control what appears in the public directory.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tool</span>
        </button>
      </div>

      {/* Simple Summary */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Tools
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{tools.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Published
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Unpublished
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {unpublishedCount}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`mb-5 flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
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

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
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
            onClick={fetchTools}
            className="mt-3 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Retry
          </button>
        </div>
      ) : tools.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-base font-medium text-slate-900 dark:text-white">No tools yet</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Click &ldquo;Add Tool&rdquo; to add your first tool or project.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tools.map((tool) => {
            const badgeStyle = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES.Other;
            const isBusy = busyId === tool._id;
            const confirmingDelete = confirmDeleteId === tool._id;

            return (
              <div
                key={tool._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      {tool.name}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}
                    >
                      {tool.category}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        tool.isPublished
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {tool.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <a
                      href={tool.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Live URL</span>
                    </a>
                    {tool.githubUrl && (
                      <a
                        href={tool.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublish(tool)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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
                        onClick={() => handleDelete(tool)}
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
                      onClick={() => setConfirmDeleteId(tool._id)}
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
        <ToolForm
          initialTool={editingTool}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
          serverErrors={serverErrors}
        />
      )}
    </main>
  );
}
