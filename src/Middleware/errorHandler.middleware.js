const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { env } = require('../config/env');

/**
 * Converts any thrown error (Mongoose validation errors, cast errors, unexpected
 * exceptions, etc.) into a consistent ApiError so the final handler only ever
 * has to deal with one error shape.
 */
const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || 'Internal Server Error';

    if (error.name === 'ValidationError') {
      statusCode = 400;
      message = Object.values(error.errors || {})
        .map((e) => e.message)
        .join('; ') || message;
    } else if (error.name === 'CastError') {
      statusCode = 400;
      message = `Invalid value for field '${error.path}'`;
    } else if (error.code === 11000) {
      statusCode = 409;
      message = 'Duplicate value violates a unique constraint';
    }

    error = new ApiError(statusCode, message, false, null);
  }
  next(error);
};

/** Final error handler - always the last middleware in the stack. Sends the JSON error envelope. */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let { statusCode, message } = err;

  if (env.NODE_ENV === 'production' && !err.isOperational) {
    statusCode = 500;
    message = 'Internal Server Error';
  }

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    logger.error(err);
  }

  const response = {
    success: false,
    error: {
      code: statusCode,
      message,
      ...(err.details ? { details: err.details } : {}),
      ...(env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(response);
};

module.exports = { errorConverter, errorHandler };
