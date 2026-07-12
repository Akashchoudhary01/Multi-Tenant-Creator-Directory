const Joi = require('joi');
const ApiError = require('../utils/ApiError');

/**
 * Generic Joi-based request validator.
 * Accepts a schema object like:
 * {
 *   params: Joi.object({...}),
 *   query: Joi.object({...}),
 *   body: Joi.object({...})
 * }
 */
const validate = (schema) => (req, res, next) => {
  const toValidate = {};

  ['params', 'query', 'body'].forEach((key) => {
    if (schema[key]) {
      toValidate[key] = req[key];
    }
  });

  const compiledSchema = Joi.object(schema);

  const { value, error } = compiledSchema.validate(toValidate, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((d) => d.message).join('; ');
    return next(new ApiError(400, `Validation error: ${details}`));
  }

  // Update only writable request properties
  if (value.params) {
    req.params = value.params;
  }

  if (value.body) {
    req.body = value.body;
  }

  // Don't overwrite req.query (read-only in Express 5).
  // If you need the validated query, store it separately.
  if (value.query) {
    req.validatedQuery = value.query;
  }

  return next();
};

module.exports = validate;