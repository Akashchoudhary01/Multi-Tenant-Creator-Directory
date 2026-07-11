const Agency = require('../models/Agency');

/**
 * Repository layer: the ONLY place in the app that talks to Mongoose for Agencies.
 * Keeps services free of query-building details and makes the data layer swappable/testable.
 */
const create = (data) => Agency.create(data);
const findById = (id) => Agency.findById(id);
const updateById = (id, updates) => Agency.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
const deleteById = (id) => Agency.findByIdAndDelete(id);

module.exports = { create, findById, updateById, deleteById };
