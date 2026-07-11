const ApiError = require('../utils/ApiError');

/** Catch-all for any route that didn't match - keeps 404 handling consistent with the rest of the API. */
const notFound = (req, res, next) => next(new ApiError(404, `Route not found - ${req.method} ${req.originalUrl}`));

module.exports = notFound;
