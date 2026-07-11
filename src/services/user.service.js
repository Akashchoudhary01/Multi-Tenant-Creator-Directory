const userRepo = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildMeta } = require('../utils/pagination');

/** Invites (creates) a new user inside the caller's own agency. */
const createUser = async (agencyId, data) => {
  const existing = await userRepo.findByEmailInAgency(data.email, agencyId);
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists in this agency');
  }
  return userRepo.create({ ...data, agency: agencyId });
};

const listUsers = async (agencyId, query) => {
  const { page, limit, skip } = buildPagination(query);
  const sort = buildSort(query.sort, { createdAt: -1 });
  const filter = {};
  if (query.role) filter.role = query.role;

  const [items, total] = await Promise.all([
    userRepo.listByAgency(agencyId, filter, { skip, limit, sort }),
    userRepo.countByAgency(agencyId, filter),
  ]);

  return { items, meta: buildMeta(total, page, limit) };
};

/** Tenant-scoped fetch: returns 404 (not 403) if the user exists but belongs to another agency. */
const getUser = async (agencyId, userId) => {
  const user = await userRepo.findByIdAndAgency(userId, agencyId);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

const updateUser = async (agencyId, userId, updates, actor) => {
  const target = await userRepo.findByIdAndAgency(userId, agencyId);
  if (!target) throw new ApiError(404, 'User not found');

  // Promoting to owner, or modifying an existing owner, requires the actor to already be an owner.
  if (updates.role && (updates.role === 'owner' || target.role === 'owner') && actor.role !== 'owner') {
    throw new ApiError(403, 'Only an owner can modify ownership roles');
  }

  return userRepo.updateById(userId, updates);
};

const deleteUser = async (agencyId, userId, actor) => {
  const target = await userRepo.findByIdAndAgency(userId, agencyId);
  if (!target) throw new ApiError(404, 'User not found');

  if (target.role === 'owner' && actor.role !== 'owner') {
    throw new ApiError(403, 'Only an owner can remove another owner');
  }

  // Guard against locking a tenant out of its own agency by deleting its last owner.
  if (target.role === 'owner') {
    const ownerCount = await userRepo.countByAgency(agencyId, { role: 'owner' });
    if (ownerCount <= 1) {
      throw new ApiError(400, 'Cannot delete the last owner of an agency');
    }
  }

  await userRepo.deleteById(userId);
};

module.exports = { createUser, listUsers, getUser, updateUser, deleteUser };
