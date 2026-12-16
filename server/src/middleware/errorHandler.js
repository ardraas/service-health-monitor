module.exports = (err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid ID' });
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (!err.status || err.status >= 500) console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
};