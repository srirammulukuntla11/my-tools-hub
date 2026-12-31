import { PromptTool, PROMPT_CATEGORIES } from '../models/PromptTool.js';
import { isValidObjectId, validatePromptInput } from '../utils/validation.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/prompts
 * Public endpoint: returns ONLY published prompt tools.
 */
export async function getPublicPrompts(req, res, next) {
  try {
    const filter = { isPublished: true };
    const { search, category } = req.query;

    if (typeof category === 'string' && category.trim() && category.trim() !== 'All') {
      if (!PROMPT_CATEGORIES.includes(category.trim())) {
        return res.json({ prompts: [], categories: PROMPT_CATEGORIES });
      }
      filter.category = category.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { howToUse: regex }];
    }

    const prompts = await PromptTool.find(filter)
      .select('title description category howToUse promptText logoUrl createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ prompts, categories: PROMPT_CATEGORIES });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/prompts
 * Protected admin endpoint: returns all prompt tools.
 */
export async function getAdminPrompts(req, res, next) {
  try {
    const prompts = await PromptTool.find({}).sort({ createdAt: -1 }).lean();
    return res.json({ prompts, categories: PROMPT_CATEGORIES });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/prompts
 * Protected admin endpoint: creates a new prompt tool.
 */
export async function createPrompt(req, res, next) {
  try {
    const { isValid, errors, data } = validatePromptInput(req.body);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed.', details: errors });
    }

    const prompt = await PromptTool.create(data);
    return res.status(201).json({ prompt });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/admin/prompts/:id
 * Protected admin endpoint: updates an existing prompt tool.
 */
export async function updatePrompt(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid prompt ID.' });
    }

    const { isValid, errors, data } = validatePromptInput(req.body);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed.', details: errors });
    }

    const prompt = await PromptTool.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!prompt) {
      return res.status(404).json({ error: 'Prompt tool not found.' });
    }

    return res.json({ prompt });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/admin/prompts/:id
 * Protected admin endpoint: deletes a prompt tool.
 */
export async function deletePrompt(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid prompt ID.' });
    }

    const prompt = await PromptTool.findByIdAndDelete(id);
    if (!prompt) {
      return res.status(404).json({ error: 'Prompt tool not found.' });
    }

    return res.json({ message: 'Prompt tool deleted successfully.', id });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/prompts/:id/publish
 * Protected admin endpoint: toggles or sets publish status.
 */
export async function togglePublishPrompt(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid prompt ID.' });
    }

    const prompt = await PromptTool.findById(id);
    if (!prompt) {
      return res.status(404).json({ error: 'Prompt tool not found.' });
    }

    if (typeof req.body?.isPublished === 'boolean') {
      prompt.isPublished = req.body.isPublished;
    } else {
      prompt.isPublished = !prompt.isPublished;
    }

    await prompt.save();
    return res.json({ prompt });
  } catch (err) {
    return next(err);
  }
}
