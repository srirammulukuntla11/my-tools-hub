import { Tool, TOOL_CATEGORIES } from '../models/Tool.js';
import { isValidObjectId, validateToolInput } from '../utils/validation.js';

/**
 * Escape special regex characters for safe case-insensitive search.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/tools
 * Public endpoint: returns ONLY published tools, optionally filtered by search & category.
 */
export async function getPublicTools(req, res, next) {
  try {
    const filter = { isPublished: true };
    const { search, category } = req.query;

    if (typeof category === 'string' && category.trim() && category.trim() !== 'All') {
      if (!TOOL_CATEGORIES.includes(category.trim())) {
        return res.json({ tools: [], categories: TOOL_CATEGORIES });
      }
      filter.category = category.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const tools = await Tool.find(filter)
      .select('name description category liveUrl githubUrl createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ tools, categories: TOOL_CATEGORIES });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/tools
 * Protected admin endpoint: returns all tools (published and unpublished).
 */
export async function getAdminTools(req, res, next) {
  try {
    const tools = await Tool.find({}).sort({ createdAt: -1 }).lean();
    return res.json({ tools, categories: TOOL_CATEGORIES });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/tools
 * Protected admin endpoint: creates a new tool.
 */
export async function createTool(req, res, next) {
  try {
    const { isValid, errors, data } = validateToolInput(req.body);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed.', details: errors });
    }

    const tool = await Tool.create(data);
    return res.status(201).json({ tool });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/admin/tools/:id
 * Protected admin endpoint: updates an existing tool.
 */
export async function updateTool(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid tool ID.' });
    }

    const { isValid, errors, data } = validateToolInput(req.body);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed.', details: errors });
    }

    const tool = await Tool.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found.' });
    }

    return res.json({ tool });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/admin/tools/:id
 * Protected admin endpoint: deletes a tool.
 */
export async function deleteTool(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid tool ID.' });
    }

    const tool = await Tool.findByIdAndDelete(id);
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found.' });
    }

    return res.json({ message: 'Tool deleted successfully.', id });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/tools/:id/publish
 * Protected admin endpoint: toggles or sets publish status.
 */
export async function togglePublishTool(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid tool ID.' });
    }

    const tool = await Tool.findById(id);
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found.' });
    }

    if (typeof req.body?.isPublished === 'boolean') {
      tool.isPublished = req.body.isPublished;
    } else {
      tool.isPublished = !tool.isPublished;
    }

    await tool.save();
    return res.json({ tool });
  } catch (err) {
    return next(err);
  }
}
