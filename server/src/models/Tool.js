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
      enum: {
        values: TOOL_CATEGORIES,
        message: 'Category must be one of the supported categories.',
      },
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
