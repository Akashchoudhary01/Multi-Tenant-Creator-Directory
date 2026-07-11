/**
 * Standard operational error used throughout the app.
 * `isOperational = true` marks errors that are expected (bad input, not found, etc.)
 * as opposed to programming bugs, which should crash loudly in non-prod environments.
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
