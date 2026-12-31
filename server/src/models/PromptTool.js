import mongoose from 'mongoose';
import { isValidLogoUrl } from './Tool.js';

export const PROMPT_CATEGORIES = [
  'Career & Resume',
  'Coding',
  'Research',
  'Automation',
  'Writing',
  'Other',
];

const promptToolSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Prompt title is required.'],
      trim: true,
      minlength: [2, 'Prompt title must be at least 2 characters.'],
      maxlength: [100, 'Prompt title must be at most 100 characters.'],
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
    howToUse: {
      type: String,
      required: [true, 'How to use instructions are required.'],
      trim: true,
      minlength: [10, 'Instructions must be at least 10 characters.'],
      maxlength: [2000, 'Instructions must be at most 2000 characters.'],
    },
    promptText: {
      type: String,
      required: [true, 'Prompt content is required.'],
      trim: true,
      minlength: [10, 'Prompt content must be at least 10 characters.'],
      maxlength: [10000, 'Prompt content must be at most 10000 characters.'],
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidLogoUrl,
        message: 'Logo must be a valid image file or HTTP/HTTPS URL.',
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

promptToolSchema.index({ isPublished: 1, category: 1, createdAt: -1 });

export const PromptTool = mongoose.model('PromptTool', promptToolSchema);
