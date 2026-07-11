const ApiError = require('../utils/ApiError');

/**
 * Role-based authorization guard. Usage: `authorize('owner', 'admin')`.
 * Must run AFTER the `authenticate` middleware, since it relies on req.user.
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authenticated'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, `Role '${req.user.role}' is not permitted to perform this action`));
  }
  return next();
};

module.exports = authorize;
