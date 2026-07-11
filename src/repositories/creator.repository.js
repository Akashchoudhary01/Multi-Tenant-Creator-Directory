const Creator = require('../models/Creator');

/** Looks up a creator by its real-world identity (platform + handle), globally (no tenant scope). */
const findByPlatformHandle = (platform, handle) => Creator.findOne({ platform, handle: handle.trim() });

/** Looks up a creator by id with NO tenant scope. Only used internally by the linking flow. */
const findGlobalById = (id) => Creator.findById(id);

const create = (data) => Creator.create(data);

/**
 * Fetches a creator ONLY if it has an agencyLinks entry for the given agency.
 * This is the single query that enforces "requests for inaccessible creators return 404":
 * if the creator exists but isn't linked to this agency, this simply returns null,
 * and the service layer turns that into a 404 - never leaking whether the creator
 * exists globally.
 */
const findByIdForAgency = (id, agencyId) => Creator.findOne({ _id: id, 'agencyLinks.agency': agencyId });

const countForAgency = (agencyId) => Creator.countDocuments({ 'agencyLinks.agency': agencyId });

/** Builds the tenant-scoped Mongo filter shared by list + count for consistency. */
const buildAgencyQuery = (agencyId, filters = {}) => {
  const query = { 'agencyLinks.agency': agencyId };

  if (filters.platform) query.platform = filters.platform;
  if (filters.category) query.category = new RegExp(`^${filters.category}$`, 'i');
  if (filters.search) query.$text = { $search: filters.search };

  if (filters.minFollowers != null || filters.maxFollowers != null) {
    query.followersCount = {};
    if (filters.minFollowers != null) query.followersCount.$gte = filters.minFollowers;
    if (filters.maxFollowers != null) query.followersCount.$lte = filters.maxFollowers;
  }

  if (filters.status) query['agencyLinks.status'] = filters.status;

  return query;
};

const listForAgency = (agencyId, filters, options) => {
  const query = buildAgencyQuery(agencyId, filters);
  const { skip, limit, sort } = options;
  return Creator.find(query).sort(sort).skip(skip).limit(limit);
};

const countList = (agencyId, filters) => Creator.countDocuments(buildAgencyQuery(agencyId, filters));

/** Appends a new per-agency link (used both when creating a brand-new creator and when linking an existing one). */
const addAgencyLink = (creatorId, link) =>
  Creator.findByIdAndUpdate(creatorId, { $push: { agencyLinks: link } }, { new: true, runValidators: true });

/** Updates only the shared/global fields of a creator (name, platform info, followers, bio, etc). */
const updateCore = (creatorId, updates) =>
  Creator.findByIdAndUpdate(creatorId, updates, { new: true, runValidators: true });

/**
 * Updates only the requesting agency's own agencyLinks entry (notes/status), using the
 * positional `$` operator so it is IMPOSSIBLE to accidentally write into another
 * agency's link, even by mistake in calling code.
 */
const updateAgencyLink = (creatorId, agencyId, updates) => {
  const setObj = {};
  Object.keys(updates).forEach((key) => {
    setObj[`agencyLinks.$.${key}`] = updates[key];
  });
  return Creator.findOneAndUpdate(
    { _id: creatorId, 'agencyLinks.agency': agencyId },
    { $set: setObj },
    { new: true, runValidators: true }
  );
};

/** Removes only the requesting agency's link (i.e. "unlink", not a global delete). */
const removeAgencyLink = (creatorId, agencyId) =>
  Creator.findByIdAndUpdate(creatorId, { $pull: { agencyLinks: { agency: agencyId } } }, { new: true });

module.exports = {
  findByPlatformHandle,
  findGlobalById,
  create,
  findByIdForAgency,
  countForAgency,
  listForAgency,
  countList,
  addAgencyLink,
  updateCore,
  updateAgencyLink,
  removeAgencyLink,
};
