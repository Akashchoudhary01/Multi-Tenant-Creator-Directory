const Joi = require('joi');

const objectId = () => Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('"{{#label}}" must be a valid id');

const createCreator = {
  body: Joi.object({
    name: Joi.string().trim().min(1).max(150).required(),
    email: Joi.string().trim().email().allow('', null),
    platform: Joi.string().valid('instagram', 'youtube', 'tiktok', 'twitter', 'twitch', 'other').required(),
    handle: Joi.string().trim().min(1).max(100).required(),
    category: Joi.string().trim().max(60),
    followersCount: Joi.number().integer().min(0),
    bio: Joi.string().allow('', null).max(1000),
    // notes are agency-private and are stored on the agencyLinks entry, not the shared creator record
    notes: Joi.string().allow('', null).max(2000),
  }),
};

const updateCreator = {
  params: Joi.object({ id: objectId().required() }),
  body: Joi.object({
    name: Joi.string().trim().min(1).max(150),
    email: Joi.string().trim().email().allow('', null),
    category: Joi.string().trim().max(60),
    followersCount: Joi.number().integer().min(0),
    bio: Joi.string().allow('', null).max(1000),
    notes: Joi.string().allow('', null).max(2000),
    status: Joi.string().valid('active', 'inactive'),
  }).min(1),
};

const idParam = {
  params: Joi.object({ id: objectId().required() }),
};

const listCreators = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    platform: Joi.string().valid('instagram', 'youtube', 'tiktok', 'twitter', 'twitch', 'other'),
    category: Joi.string(),
    search: Joi.string(),
    minFollowers: Joi.number().integer().min(0),
    maxFollowers: Joi.number().integer().min(0),
    status: Joi.string().valid('active', 'inactive'),
    sort: Joi.string(),
  }),
};

const linkCreator = {
  params: Joi.object({ id: objectId().required() }),
  body: Joi.object({
    notes: Joi.string().allow('', null).max(2000),
  }),
};

module.exports = { createCreator, updateCreator, idParam, listCreators, linkCreator };
