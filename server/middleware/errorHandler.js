const ApiError = require('../utils/ApiError');

/**
 * Converts known Mongoose/JWT error types into ApiError so responses stay
 * consistent regardless of where in the stack the error originated.
 */
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid value for field "${err.path}": ${err.value}`);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return ApiError.conflict(`Duplicate value for field "${field}". Please use another value.`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return ApiError.badRequest('Validation failed', errors);
  }

  if (err.name === 'JsonWebTokenError') {
    return ApiError.unauthorized('Invalid token. Please log in again.');
  }

  if (err.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Session expired. Please log in again.');
  }

  if (err.name === 'MulterError') {
    return ApiError.badRequest(`File upload error: ${err.message}`);
  }

  return null;
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalized = normalizeError(err) || err;
  const statusCode = normalized.statusCode && normalized.statusCode >= 100 ? normalized.statusCode : 500;
  const isOperational = normalized.isOperational || statusCode < 500;

  if (!isOperational) {
    // Log unexpected/programmer errors loudly for debugging
    console.error('[UNHANDLED ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message: isOperational ? normalized.message : 'Something went wrong. Please try again later.',
    errors: normalized.errors || [],
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};

const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.originalUrl}`));
};

module.exports = { errorHandler, notFound };
