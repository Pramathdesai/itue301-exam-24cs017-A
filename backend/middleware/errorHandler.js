function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: 'Route not found.' });
}

function errorHandler(error, req, res, next) {
  if (error instanceof SyntaxError && error.status === 400 && Object.prototype.hasOwnProperty.call(error, 'body')) {
    return res.status(400).json({ success: false, message: 'Request body contains invalid JSON.' });
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: messages.join(' ') });
  }
  if (error && error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier.' });
  }
  console.error('[ERROR]', error.message);
  return res.status(500).json({ success: false, message: 'Internal server error.' });
}

module.exports = { notFoundHandler, errorHandler };
