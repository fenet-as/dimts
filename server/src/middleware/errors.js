function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const code = err.code || (status === 500 ? "INTERNAL_ERROR" : "BAD_REQUEST");
  const message = status === 500 ? "Something went wrong. Please try again." : err.message;
  if (status === 500) {
    console.error(`[error] ${req.method} ${req.path}:`, err.message);
  }
  res.status(status).json({ error: { code, message } });
}

module.exports = { errorHandler };
