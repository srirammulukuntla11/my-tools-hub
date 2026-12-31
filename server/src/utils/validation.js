import mongoose from 'mongoose';
import { isValidHttpUrl, isValidLogoUrl } from '../models/Tool.js';
import { PROMPT_CATEGORIES } from '../models/PromptTool.js';

/**
 * Validate and sanitize tool input payload for create/update operations.
 * Returns { isValid, errors, data } where errors is a field-keyed map if invalid.
 */
export function validateToolInput(body) {
  const errors = {};
  const payload = body && typeof body === 'object' ? body : {};

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const category = typeof payload.category === 'string' ? payload.category.trim() : '';
  const liveUrl = typeof payload.liveUrl === 'string' ? payload.liveUrl.trim() : '';
  const githubUrl = typeof payload.githubUrl === 'string' ? payload.githubUrl.trim() : '';
  const logoUrl = typeof payload.logoUrl === 'string' ? payload.logoUrl.trim() : '';
  const isPublished = Boolean(payload.isPublished);

  if (!name) {
    errors.name = 'Tool name is required.';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Tool name must be between 2 and 100 characters.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 5 || description.length > 500) {
    errors.description = 'Description must be between 5 and 500 characters.';
  }

  if (!category) {
    errors.category = 'Category is required.';
  } else if (category.length < 2 || category.length > 50) {
    errors.category = 'Category must be between 2 and 50 characters.';
  }

  if (!liveUrl) {
    errors.liveUrl = 'Live application URL is required.';
  } else if (!isValidHttpUrl(liveUrl)) {
    errors.liveUrl = 'Live application URL must start with http:// or https://.';
  }

  if (githubUrl && !isValidHttpUrl(githubUrl)) {
    errors.githubUrl = 'GitHub repository URL must start with http:// or https://.';
  }

  if (logoUrl && !isValidLogoUrl(logoUrl)) {
    errors.logoUrl = 'Logo must be a valid image file (max ~250KB) or HTTP/HTTPS URL.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      description,
      category,
      liveUrl,
      githubUrl,
      logoUrl,
      isPublished,
    },
  };
}

/**
 * Validate and sanitize prompt tool input payload for create/update operations.
 */
export function validatePromptInput(body) {
  const errors = {};
  const payload = body && typeof body === 'object' ? body : {};

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const category = typeof payload.category === 'string' ? payload.category.trim() : '';
  const howToUse = typeof payload.howToUse === 'string' ? payload.howToUse.trim() : '';
  const promptText = typeof payload.promptText === 'string' ? payload.promptText.trim() : '';
  const logoUrl = typeof payload.logoUrl === 'string' ? payload.logoUrl.trim() : '';
  const isPublished = Boolean(payload.isPublished);

  if (!title) {
    errors.title = 'Prompt title is required.';
  } else if (title.length < 2 || title.length > 100) {
    errors.title = 'Prompt title must be between 2 and 100 characters.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 5 || description.length > 500) {
    errors.description = 'Description must be between 5 and 500 characters.';
  }

  if (!category) {
    errors.category = 'Category is required.';
  } else if (category.length < 2 || category.length > 50) {
    errors.category = 'Category must be between 2 and 50 characters.';
  }

  if (!howToUse) {
    errors.howToUse = 'How to use instructions are required.';
  } else if (howToUse.length < 10 || howToUse.length > 2000) {
    errors.howToUse = 'Instructions must be between 10 and 2000 characters.';
  }

  if (!promptText) {
    errors.promptText = 'Prompt content is required.';
  } else if (promptText.length < 10 || promptText.length > 10000) {
    errors.promptText = 'Prompt content must be between 10 and 10000 characters.';
  }

  if (logoUrl && !isValidLogoUrl(logoUrl)) {
    errors.logoUrl = 'Logo must be a valid image file (max ~250KB) or HTTP/HTTPS URL.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      description,
      category,
      howToUse,
      promptText,
      logoUrl,
      isPublished,
    },
  };
}

/**
 * Check if an ID string is a valid MongoDB ObjectId.
 */
export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
