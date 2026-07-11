/**
 * Shared pagination / sorting helpers used by every "list" service method.
 */

/** Normalizes page/limit query params into safe, bounded numbers. */
const buildPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Converts a "field:asc,field2:desc" query string into a Mongoose sort object.
 * Falls back to the provided default sort when no valid sort is given.
 */
const buildSort = (sortQuery, fallback = { createdAt: -1 }) => {
  if (!sortQuery) return fallback;
  const sort = {};
  sortQuery.split(',').forEach((part) => {
    const [field, dir] = part.split(':');
    if (field && field.trim()) {
      sort[field.trim()] = dir && dir.toLowerCase() === 'desc' ? -1 : 1;
    }
  });
  return Object.keys(sort).length ? sort : fallback;
};

/** Builds a consistent pagination metadata block for list responses. */
const buildMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.max(Math.ceil(total / limit), 1),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { buildPagination, buildSort, buildMeta };
