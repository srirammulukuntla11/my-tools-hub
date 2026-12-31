import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { PROMPT_CATEGORIES } from '../constants/categories';

const PRESET_PROMPT_CATEGORIES = PROMPT_CATEGORIES.filter((c) => c !== 'Other');

function processLogoFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, GIF, or SVG).'));
      return;
    }

    if (file.type === 'image/svg+xml') {
      if (file.size > 150 * 1024) {
        reject(new Error('SVG logo must be smaller than 150KB.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read SVG file.'));
      reader.readAsDataURL(file);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image file must be smaller than 5MB.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 128;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to process image in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        reject(new Error('Failed to process image file.'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not load the selected image.'));
    };
    img.src = objectUrl;
  });
}

export default function PromptForm({
  initialPrompt,
  onSubmit,
  onCancel,
  submitting,
  serverErrors,
}) {
  const isEditing = Boolean(initialPrompt);
  const fileInputRef = useRef(null);

  const initialCat = initialPrompt?.category || PRESET_PROMPT_CATEGORIES[0];
  const isPreset = PRESET_PROMPT_CATEGORIES.includes(initialCat);

  const [title, setTitle] = useState(initialPrompt?.title || '');
  const [description, setDescription] = useState(initialPrompt?.description || '');
  const [categorySelect, setCategorySelect] = useState(isPreset ? initialCat : 'Other');
  const [customCategory, setCustomCategory] = useState(
    !isPreset && initialCat !== 'Other' ? initialCat : ''
  );
  const [howToUse, setHowToUse] = useState(initialPrompt?.howToUse || '');
  const [promptText, setPromptText] = useState(initialPrompt?.promptText || '');
  const [logoUrl, setLogoUrl] = useState(initialPrompt?.logoUrl || '');
  const [isPublished, setIsPublished] = useState(Boolean(initialPrompt?.isPublished));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && typeof serverErrors === 'object') {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const processedDataUrl = await processLogoFile(file);
      setLogoUrl(processedDataUrl);
      setErrors((prev) => ({ ...prev, logoUrl: undefined }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, logoUrl: err.message }));
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const finalCategory =
    categorySelect === 'Other' ? customCategory.trim() : categorySelect;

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

    if (!finalCategory) {
      nextErrors.category =
        categorySelect === 'Other'
          ? 'Please enter your custom category name.'
          : 'Please select a valid category.';
    } else if (finalCategory.length < 2 || finalCategory.length > 50) {
      nextErrors.category = 'Category must be between 2 and 50 characters.';
    }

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
      category: finalCategory,
      howToUse: howToUse.trim(),
      promptText: promptText.trim(),
      logoUrl,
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
            {isEditing ? 'Edit Prompt' : 'Add New Prompt'}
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
          {/* Logo Upload */}
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Prompt logo{' '}
              <span className="font-normal normal-case text-zinc-400">(optional)</span>
            </span>
            <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Prompt logo preview"
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <ImagePlus className="h-5 w-5 text-zinc-400" />
                )}
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="prompt-logo-upload"
                />
                <label
                  htmlFor="prompt-logo-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{logoUrl ? 'Change logo' : 'Upload image'}</span>
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
            {errors.logoUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.logoUrl}</p>
            )}
          </div>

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
              value={categorySelect}
              onChange={(e) => setCategorySelect(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {PROMPT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {categorySelect === 'Other' && (
              <div className="mt-2.5">
                <label htmlFor="prompt-custom-category" className="sr-only">
                  Custom category name
                </label>
                <input
                  id="prompt-custom-category"
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter custom category (e.g., Interview Prep, Design)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1982D8] focus:outline-none focus:ring-2 focus:ring-[#1982D8]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            )}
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
                Published prompts appear on the Home directory.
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
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Prompt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
