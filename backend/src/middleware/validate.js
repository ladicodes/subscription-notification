module.exports = (schema) => (req, res, next) => {
  const parsed = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params
  });

  if (!parsed.success) {
    return res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.errors.map((error) => ({
        field: error.path.filter((part) => !["body", "query", "params"].includes(part)).join(".") || "request",
        message: error.message
      }))
    });
  }

  req.body = parsed.data.body || req.body;
  req.query = parsed.data.query || req.query;
  req.params = parsed.data.params || req.params;
  return next();
};
