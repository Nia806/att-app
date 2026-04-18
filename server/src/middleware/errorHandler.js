/**
 * Global error handler middleware
 * Returns generic error messages to prevent information leakage
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);
  
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File too large. Maximum size is 10MB.' });
  }

  // Multer file type error
  if (err.message && err.message.includes('File type')) {
    return res.status(415).json({ message: err.message });
  }

  // Zod validation error
  if (err.name === 'ZodError') {
    return res.status(400).json({ message: 'Validation failed' });
  }

  // Prisma known request error
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with this data already exists' });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Record not found' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Authentication failed' });
  }

  // Default - generic error message
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'An unexpected error occurred' : err.message;

  res.status(statusCode).json({ message });
}
