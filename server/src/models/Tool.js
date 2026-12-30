import mongoose from 'mongoose';

export const TOOL_CATEGORIES = [
  'AI Agents',
  'n8n Automations',
  'AI/ML Projects',
  'Developer Tools',
  'Full Stack Applications',
  'Other',
];

/**
 * Validate that a string is a valid HTTP or HTTPS URL.
 * Rejects javascript:, data:, ftp:, and malformed URLs.
 */
export function isValidHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate an optional tool logo (either an http(s) URL or a base64 image Data URL up to 350KB).
 */
export function isValidLogoUrl(value) {
  if (value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length > 350_000) return false;
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(
      trimmed
    )
  ) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

const toolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tool name is required.'],
      trim: true,
      minlength: [2, 'Tool name must be at least 2 characters.'],
      maxlength: [100, 'Tool name must be at most 100 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters.'],
      maxlength: [500, 'Description must be at most 500 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true,
      minlength: [2, 'Category must be at least 2 characters.'],
      maxlength: [50, 'Category must be at most 50 characters.'],
    },
    liveUrl: {
      type: String,
      required: [true, 'Live application URL is required.'],
      trim: true,
      validate: {
        validator: isValidHttpUrl,
        message: 'Live application URL must be a valid HTTP or HTTPS URL.',
      },
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (val) => val === '' || isValidHttpUrl(val),
        message: 'GitHub repository URL must be a valid HTTP or HTTPS URL.',
      },
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidLogoUrl,
        message: 'Logo must be a valid image upload or HTTP/HTTPS URL.',
      },
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

toolSchema.index({ isPublished: 1, category: 1, createdAt: -1 });

export const Tool = mongoose.model('Tool', toolSchema);
