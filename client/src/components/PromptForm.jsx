import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PROMPT_CATEGORIES } from '../constants/categories';

export default function PromptForm({
  initialPrompt,
  onSubmit,
  onCancel,
  submitting,
  serverErrors,
}) {
  const isEditing = Boolean(initialPrompt);

  const [title, setTitle] = useState(initialPrompt?.title || '');
  const [description, setDescription] = useState(initialPrompt?.description || '');
  const [category, setCategory] = useState(initialPrompt?.category || PROMPT_CATEGORIES[0]);
  const [howToUse, setHowToUse] = useState(initialPrompt?.howToUse || '');
  const [promptText, setPromptText] = useState(initialPrompt?.promptText || '');
  const [isPublished, setIsPublished] = useState(Boolean(initialPrompt?.isPublished));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && typeof serverErrors === 'object') {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const validate = () => {
    const nextErrors = {};
    const t = title.trim();
    const d = description.trim();
    const h = howToUse.trim();
    const p = promptText.trim();

    if (!t) nextErrors.title = 'Prompt title is required.';
    else if (t.length < 2 || t.length > 100)
      nextErrors.title = 'Prompt title must be between 2 and 100 characters.';

    if (!d) nextErrors.description = 'Description is required.';
    else if (d.length < 5 || d.length > 500)
      nextErrors.description = 'Description must be between 5 and 500 characters.';

    if (!category || !PROMPT_CATEGORIES.includes(category))
      nextErrors.category = 'Please select a valid category.';

    if (!h) nextErrors.howToUse = 'How to use instructions are required.';
    else if (h.length < 10 || h.length > 2000)
      nextErrors.howToUse = 'Instructions must be between 10 and 2000 characters.';

    if (!p) nextErrors.promptText = 'Prompt content is required.';
    else if (p.length < 10 || p.length > 10000)
      nextErrors.promptText = 'Prompt content must be between 10 and 10000 characters.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      howToUse: howToUse.trim(),
      promptText: promptText.trim(),
      isPublished,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="prompt-form-title" className="text-lg font-semibold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Prompt Tool' : 'Add New Prompt Tool'}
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
              htmlFor="prompt-title"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Prompt title <span className="text-rose-500">*</span>
            </label>
            <input
              id="prompt-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 1-Page Resume + Top 3 GitHub Projects Tailor"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>}
          </div>

          <div>
            <label
              htmlFor="prompt-description"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Short description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="prompt-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly explain what this prompt produces..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="prompt-category"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="prompt-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {PROMPT_CATEGORIES.map((cat) => (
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
              htmlFor="prompt-how-to-use"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              How to use (inputs &amp; steps) <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="prompt-how-to-use"
              rows={3}
              value={howToUse}
              onChange={(e) => setHowToUse(e.target.value)}
              placeholder="e.g., 1. Attach your 1-page resume PDF. 2. Paste target Role, JD, and GitHub profile URL. 3. Run the prompt."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.howToUse && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.howToUse}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="prompt-text"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Prompt content <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="prompt-text"
              rows={5}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Paste the full prompt template here..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {errors.promptText && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.promptText}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <label
                htmlFor="prompt-published"
                className="text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Publish publicly
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Published prompt tools appear on the Prompt Tools page.
              </p>
            </div>
            <input
              id="prompt-published"
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#1982D8] focus:ring-[#1982D8]"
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
              className="rounded-lg bg-[#1982D8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1478CE] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Prompt Tool'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
