const agencyRepo = require('../repositories/agency.repository');
const userRepo = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');

/**
 * Registers a brand-new tenant: creates the Agency, then creates its first User
 * with role 'owner'. This is the only endpoint in the whole API that does not
 * require an X-User-Id header, since it's how a tenant (and its first user id) is born.
 */
const registerAgency = async ({ agencyName, plan, ownerName, ownerEmail }) => {
  const agency = await agencyRepo.create({ name: agencyName, plan: plan || 'free' });
  const owner = await userRepo.create({
    name: ownerName,
    email: ownerEmail,
    role: 'owner',
    agency: agency._id,
  });
  return { agency, owner };
};

const getAgency = async (agencyId) => {
  const agency = await agencyRepo.findById(agencyId);
  if (!agency) throw new ApiError(404, 'Agency not found');
  return agency;
};

const updateAgency = async (agencyId, updates) => {
  const agency = await agencyRepo.updateById(agencyId, updates);
  if (!agency) throw new ApiError(404, 'Agency not found');
  return agency;
};

const deleteAgency = async (agencyId) => {
  const agency = await agencyRepo.deleteById(agencyId);
  if (!agency) throw new ApiError(404, 'Agency not found');
  return agency;
};

module.exports = { registerAgency, getAgency, updateAgency, deleteAgency };
