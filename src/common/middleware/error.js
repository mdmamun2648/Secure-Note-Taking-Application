const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' });
// Express identifies error middleware by its four-argument signature.
const errorHandler = (err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ message: err.message });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed', errors: Object.values(err.errors).map((error) => error.message) });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid value' });
  if (err.code === 11000) return res.status(409).json({ message: 'Email already in use' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
};
module.exports = { notFound, errorHandler };
