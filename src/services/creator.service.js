const creatorRepo = require('../repositories/creator.repository');
const agencyRepo = require('../repositories/agency.repository');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildMeta } = require('../utils/pagination');

/**
 * Converts a raw Creator document into the shape a specific agency is allowed to see:
 * all shared/global fields, PLUS only that agency's own agencyLinks entry (exposed
 * as top-level `notes`/`status`/`linkedAt`). Every other agency's link data is
 * dropped entirely - this is what guarantees "each agency only sees its own notes".
 */
const serializeForAgency = (creatorDoc, agencyId) => {
  const creator = creatorDoc.toObject ? creatorDoc.toObject() : creatorDoc;
  const link = creator.agencyLinks.find((l) => l.agency.toString() === agencyId.toString());

  return {
    id: creator._id,
    name: creator.name,
    email: creator.email,
    platform: creator.platform,
    handle: creator.handle,
    category: creator.category,
    followersCount: creator.followersCount,
    bio: creator.bio,
    notes: link ? link.notes : '',
    status: link ? link.status : undefined,
    linkedAt: link ? link.linkedAt : undefined,
    createdAt: creator.createdAt,
    updatedAt: creator.updatedAt,
  };
};

/** Throws 403 if the agency has already reached its plan's creator limit. */
const assertUnderPlanLimit = async (agencyId) => {
  const agency = await agencyRepo.findById(agencyId);
  if (!agency) throw new ApiError(404, 'Agency not found');

  const limit = agency.getCreatorLimit();
  const current = await creatorRepo.countForAgency(agencyId);

  if (current >= limit) {
    throw new ApiError(
      403,
      `Creator limit reached for the '${agency.plan}' plan (max ${limit}). Upgrade your plan to add more creators.`
    );
  }
};

/**
 * Creates a creator for the calling agency. If a creator with the same
 * platform+handle already exists globally, this agency is simply linked to it
 * (rather than duplicating the creator) - as long as it isn't linked already.
 */
const createCreator = async (agencyId, userId, data) => {
  await assertUnderPlanLimit(agencyId);

  const { notes, ...core } = data;
  let creator = await creatorRepo.findByPlatformHandle(core.platform, core.handle);

  const link = {
    agency: agencyId,
    notes: notes || '',
    addedBy: userId,
    linkedAt: new Date(),
  };

  if (creator) {
    const alreadyLinked = creator.agencyLinks.some((l) => l.agency.toString() === agencyId.toString());
    if (alreadyLinked) {
      throw new ApiError(409, 'This creator is already linked to your agency');
    }
    creator = await creatorRepo.addAgencyLink(creator._id, link);
  } else {
    creator = await creatorRepo.create({ ...core, agencyLinks: [link] });
  }

  return serializeForAgency(creator, agencyId);
};

/** Links an EXISTING (globally known) creator to the calling agency, e.g. discovered via another tenant. */
const linkExistingCreator = async (agencyId, userId, creatorId, notes) => {
  await assertUnderPlanLimit(agencyId);

  const creator = await creatorRepo.findGlobalById(creatorId);
  if (!creator) throw new ApiError(404, 'Creator not found');

  const alreadyLinked = creator.agencyLinks.some((l) => l.agency.toString() === agencyId.toString());
  if (alreadyLinked) {
    throw new ApiError(409, 'This creator is already linked to your agency');
  }

  const updated = await creatorRepo.addAgencyLink(creatorId, {
    agency: agencyId,
    notes: notes || '',
    addedBy: userId,
    linkedAt: new Date(),
  });

  return serializeForAgency(updated, agencyId);
};

const listCreators = async (agencyId, query) => {
  const { page, limit, skip } = buildPagination(query);
  const sort = buildSort(query.sort, { createdAt: -1 });
  const filters = {
    platform: query.platform,
    category: query.category,
    search: query.search,
    minFollowers: query.minFollowers,
    maxFollowers: query.maxFollowers,
    status: query.status,
  };

  const [items, total] = await Promise.all([
    creatorRepo.listForAgency(agencyId, filters, { skip, limit, sort }),
    creatorRepo.countList(agencyId, filters),
  ]);

  return {
    items: items.map((c) => serializeForAgency(c, agencyId)),
    meta: buildMeta(total, page, limit),
  };
};

/** Tenant-scoped fetch. Returns 404 for creators that exist but aren't linked to this agency. */
const getCreator = async (agencyId, creatorId) => {
  const creator = await creatorRepo.findByIdForAgency(creatorId, agencyId);
  if (!creator) throw new ApiError(404, 'Creator not found');
  return serializeForAgency(creator, agencyId);
};

/**
 * Updates a creator. Shared fields (name, platform info, followers, bio) are updated
 * on the global document; `notes`/`status` are updated ONLY on the requesting agency's
 * own agencyLinks entry, so it is structurally impossible to edit another agency's notes.
 */
const updateCreator = async (agencyId, creatorId, updates) => {
  const creator = await creatorRepo.findByIdForAgency(creatorId, agencyId);
  if (!creator) throw new ApiError(404, 'Creator not found');

  const { notes, status, ...coreUpdates } = updates;
  let updated = creator;

  if (Object.keys(coreUpdates).length > 0) {
    updated = await creatorRepo.updateCore(creatorId, coreUpdates);
  }

  if (notes !== undefined || status !== undefined) {
    const linkUpdates = {};
    if (notes !== undefined) linkUpdates.notes = notes;
    if (status !== undefined) linkUpdates.status = status;
    updated = await creatorRepo.updateAgencyLink(creatorId, agencyId, linkUpdates);
  }

  return serializeForAgency(updated, agencyId);
};

/** "Deleting" a creator from an agency's perspective only removes that agency's link, never the global record. */
const unlinkCreator = async (agencyId, creatorId) => {
  const creator = await creatorRepo.findByIdForAgency(creatorId, agencyId);
  if (!creator) throw new ApiError(404, 'Creator not found');
  await creatorRepo.removeAgencyLink(creatorId, agencyId);
};

module.exports = {
  createCreator,
  linkExistingCreator,
  listCreators,
  getCreator,
  updateCreator,
  unlinkCreator,
  serializeForAgency,
};
