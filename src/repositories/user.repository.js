const User = require('../models/User');

const create = (data) => User.create(data);

const findById = (id) => User.findById(id);

/** Fetches a user ONLY if it belongs to the given agency - the core tenant-isolation guard. */
const findByIdAndAgency = (id, agencyId) => User.findOne({ _id: id, agency: agencyId });

const findByEmailInAgency = (email, agencyId) =>
  User.findOne({ email: email.toLowerCase(), agency: agencyId });

const countByAgency = (agencyId, filter = {}) => User.countDocuments({ agency: agencyId, ...filter });

const listByAgency = (agencyId, filter, options) => {
  const { skip, limit, sort } = options;
  return User.find({ agency: agencyId, ...filter }).sort(sort).skip(skip).limit(limit);
};

const updateById = (id, updates) => User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

const deleteById = (id) => User.findByIdAndDelete(id);

module.exports = {
  create,
  findById,
  findByIdAndAgency,
  findByEmailInAgency,
  countByAgency,
  listByAgency,
  updateById,
  deleteById,
};
