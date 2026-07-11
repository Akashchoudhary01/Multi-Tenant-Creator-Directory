const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const userRepo = require('../repositories/user.repository');

/**
 * Authenticates a request using the `X-User-Id` header.
 * This is a deliberately simple auth scheme (no JWT/session) as specified by the
 * assignment: the header value IS the user's Mongo _id. On success it attaches:
 *   req.user     -> the full User document
 *   req.agencyId -> that user's agency id (string) - used everywhere for tenant scoping
 *   req.agency   -> the populated Agency document
 */
const authenticate = catchAsync(async (req, res, next) => {
  const userId = req.header('X-User-Id');

  if (!userId) {
    throw new ApiError(401, 'Missing X-User-Id header');
  }
  if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
    throw new ApiError(401, 'Invalid X-User-Id header');
  }

  const user = await userRepo.findById(userId).populate('agency');
  if (!user) {
    throw new ApiError(401, 'No user found for the provided X-User-Id');
  }
  if (!user.agency) {
    throw new ApiError(401, 'User is not attached to a valid agency');
  }

  req.user = user;
  req.agency = user.agency;
  req.agencyId = user.agency._id.toString();
  next();
});

module.exports = authenticate;
