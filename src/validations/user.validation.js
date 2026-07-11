const Joi = require('joi');

const objectId = () => Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('"{{#label}}" must be a valid id');

const createUser = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    email: Joi.string().trim().email().required(),
    role: Joi.string().valid('owner', 'admin', 'member').default('member'),
  }),
};

const updateUser = {
  params: Joi.object({ id: objectId().required() }),
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120),
    role: Joi.string().valid('owner', 'admin', 'member'),
  }).min(1),
};

const idParam = {
  params: Joi.object({ id: objectId().required() }),
};

const listUsers = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    role: Joi.string().valid('owner', 'admin', 'member'),
    sort: Joi.string(),
  }),
};

module.exports = { createUser, updateUser, idParam, listUsers };
