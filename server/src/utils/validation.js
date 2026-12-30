import mongoose from 'mongoose';
import { isValidHttpUrl, isValidLogoUrl } from '../models/Tool.js';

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
 * Check if an ID string is a valid MongoDB ObjectId.
 */
export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
