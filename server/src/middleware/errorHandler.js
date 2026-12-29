/**
 * 404 handler for unknown API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

/**
 * Global Express error handler. Never leaks stack traces or secrets in production.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
  }

  if (err?.name === 'ValidationError') {
    const details = {};
    for (const [field, issue] of Object.entries(err.errors || {})) {
      details[field] = issue.message;
    }
    return res.status(400).json({ error: 'Validation failed.', details });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier format.' });
  }

  const status = err?.statusCode || err?.status || 500;
  const message =
    status < 500
      ? err.message
      : process.env.NODE_ENV === 'production'
        ? 'An unexpected server error occurred.'
        : err.message || 'Internal server error.';

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(`[Server Error ${status}]:`, err.message);
  }

  return res.status(status).json({ error: message });
}
