import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TOOL_CATEGORIES } from '../constants/categories';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ToolForm({ initialTool, onSubmit, onCancel, submitting, serverErrors }) {
  const isEditing = Boolean(initialTool);

  const [name, setName] = useState(initialTool?.name || '');
  const [description, setDescription] = useState(initialTool?.description || '');
  const [category, setCategory] = useState(initialTool?.category || TOOL_CATEGORIES[0]);
  const [liveUrl, setLiveUrl] = useState(initialTool?.liveUrl || '');
  const [githubUrl, setGithubUrl] = useState(initialTool?.githubUrl || '');
  const [isPublished, setIsPublished] = useState(Boolean(initialTool?.isPublished));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && typeof serverErrors === 'object') {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const validate = () => {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedLive = liveUrl.trim();
    const trimmedGit = githubUrl.trim();

    if (!trimmedName) {
      nextErrors.name = 'Tool name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = 'Tool name must be between 2 and 100 characters.';
    }

    if (!trimmedDesc) {
      nextErrors.description = 'Description is required.';
    } else if (trimmedDesc.length < 5 || trimmedDesc.length > 500) {
      nextErrors.description = 'Description must be between 5 and 500 characters.';
    }

    if (!category || !TOOL_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please select a valid category.';
    }

    if (!trimmedLive) {
      nextErrors.liveUrl = 'Live application URL is required.';
    } else if (!isValidHttpUrl(trimmedLive)) {
      nextErrors.liveUrl = 'Please enter a valid URL starting with http:// or https://.';
    }

    if (trimmedGit && !isValidHttpUrl(trimmedGit)) {
      nextErrors.githubUrl = 'Please enter a valid URL starting with http:// or https://.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      category,
      liveUrl: liveUrl.trim(),
      githubUrl: githubUrl.trim(),
      isPublished,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="tool-form-title" className="text-lg font-semibold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Tool' : 'Add New Tool'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="tool-name"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Tool name <span className="text-rose-500">*</span>
            </label>
            <input
              id="tool-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Prompt Workbench"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>}
          </div>

          <div>
            <label
              htmlFor="tool-description"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="tool-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what this tool does..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-category"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="tool-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {TOOL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.category}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-live-url"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Live application URL <span className="text-rose-500">*</span>
            </label>
            <input
              id="tool-live-url"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://my-tool.vercel.app"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.liveUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.liveUrl}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-github-url"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              GitHub repository URL <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="tool-github-url"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.githubUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.githubUrl}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <label
                htmlFor="tool-published"
                className="text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Publish publicly
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Published tools appear on the public directory.
              </p>
            </div>
            <input
              id="tool-published"
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Tool'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
