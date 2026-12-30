import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { TOOL_CATEGORIES } from '../constants/categories';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const PRESET_CATEGORIES = TOOL_CATEGORIES.filter((c) => c !== 'Other');

/**
 * Resize raster images to a crisp max 128x128 PNG data URL so logos stay lightweight.
 * Small SVGs are read directly as base64 data URLs.
 */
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
        const dataUrl = canvas.toDataURL('image/png');
        resolve(dataUrl);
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

export default function ToolForm({ initialTool, onSubmit, onCancel, submitting, serverErrors }) {
  const isEditing = Boolean(initialTool);
  const fileInputRef = useRef(null);

  const initialCat = initialTool?.category || PRESET_CATEGORIES[0];
  const isPreset = PRESET_CATEGORIES.includes(initialCat);

  const [name, setName] = useState(initialTool?.name || '');
  const [description, setDescription] = useState(initialTool?.description || '');
  const [categorySelect, setCategorySelect] = useState(isPreset ? initialCat : 'Other');
  const [customCategory, setCustomCategory] = useState(
    !isPreset && initialCat !== 'Other' ? initialCat : ''
  );
  const [liveUrl, setLiveUrl] = useState(initialTool?.liveUrl || '');
  const [githubUrl, setGithubUrl] = useState(initialTool?.githubUrl || '');
  const [logoUrl, setLogoUrl] = useState(initialTool?.logoUrl || '');
  const [isPublished, setIsPublished] = useState(Boolean(initialTool?.isPublished));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && typeof serverErrors === 'object') {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onCancel, submitting]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const processedDataUrl = await processLogoFile(file);
      setLogoUrl(processedDataUrl);
      setErrors((prev) => ({ ...prev, logoUrl: undefined }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        logoUrl: err.message || 'Failed to upload logo.',
      }));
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

    if (!finalCategory) {
      nextErrors.category =
        categorySelect === 'Other'
          ? 'Please enter your custom category name.'
          : 'Please select a category.';
    } else if (finalCategory.length < 2 || finalCategory.length > 50) {
      nextErrors.category = 'Category must be between 2 and 50 characters.';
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
      category: finalCategory,
      liveUrl: liveUrl.trim(),
      githubUrl: githubUrl.trim(),
      logoUrl,
      isPublished,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#7C7E8B]/30 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111827]">
        <div className="mb-5 flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div>
            <h2 id="tool-form-title" className="text-lg font-semibold text-zinc-900 dark:text-white">
              {isEditing ? 'Edit Tool' : 'Add New Tool'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {isEditing
                ? 'Update details and visibility for this tool.'
                : 'Add a new daily-use tool to your personal hub.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close form"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Logo Upload */}
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Tool logo{' '}
              <span className="font-normal normal-case text-zinc-400">(optional)</span>
            </span>
            <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Tool logo preview"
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
                  id="tool-logo-upload"
                />
                <label
                  htmlFor="tool-logo-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{logoUrl ? 'Change logo' : 'Upload image'}</span>
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                )}

                <p className="w-full text-[11px] text-zinc-400 dark:text-zinc-500">
                  PNG, JPG, WebP, GIF, or SVG. Automatically resized to 128×128.
                </p>
              </div>
            </div>
            {errors.logoUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.logoUrl}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Tool name <span className="text-rose-500">*</span>
            </label>
            <input
              id="tool-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Excalidraw"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="tool-description"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Description <span className="text-rose-500">*</span>
              </label>
              <span className="font-mono text-[11px] text-zinc-400">
                {description.length}/500
              </span>
            </div>
            <textarea
              id="tool-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what this tool does..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          {/* Category + Custom Input when Other is selected */}
          <div>
            <label
              htmlFor="tool-category"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="tool-category"
              value={categorySelect}
              onChange={(e) => setCategorySelect(e.target.value)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            >
              {TOOL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {categorySelect === 'Other' && (
              <div className="mt-2.5">
                <label htmlFor="tool-custom-category" className="sr-only">
                  Custom category name
                </label>
                <input
                  id="tool-custom-category"
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Type your custom category (e.g., Design, Writing, Finance)..."
                  className="h-10 w-full rounded-xl border border-indigo-300 bg-indigo-50/30 px-3.5 text-sm text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-indigo-500/40 dark:bg-indigo-950/20 dark:text-white"
                />
              </div>
            )}

            {errors.category && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.category}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-live-url"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Live application URL <span className="text-rose-500">*</span>
            </label>
            <input
              id="tool-live-url"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://my-tool.vercel.app"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 font-mono text-xs text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            />
            {errors.liveUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.liveUrl}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tool-github-url"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              GitHub repository URL{' '}
              <span className="font-normal normal-case text-zinc-400">(optional)</span>
            </label>
            <input
              id="tool-github-url"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 font-mono text-xs text-zinc-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            />
            {errors.githubUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.githubUrl}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              <label
                htmlFor="tool-published"
                className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
              >
                Publish publicly
              </label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Visible to all visitors in the public directory.
              </p>
            </div>
            <button
              id="tool-published"
              type="button"
              role="switch"
              aria-checked={isPublished}
              onClick={() => setIsPublished((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-950 ${
                isPublished ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  isPublished ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#1982D8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1478CE] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Tool'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
