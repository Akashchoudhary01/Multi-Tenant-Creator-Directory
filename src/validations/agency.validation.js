const Joi = require('joi');

/** Public endpoint: registers a brand-new tenant + its first owner user in one call. */
const createAgency = {
  body: Joi.object({
    agencyName: Joi.string().trim().min(2).max(120).required(),
    plan: Joi.string().valid('free', 'pro').default('free'),
    ownerName: Joi.string().trim().min(2).max(120).required(),
    ownerEmail: Joi.string().trim().email().required(),
  }),
};

const updateAgency = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120),
    plan: Joi.string().valid('free', 'pro'),
  }).min(1),
};

module.exports = { createAgency, updateAgency };
