const Joi = require('joi');
const ApiError = require('../utils/ApiError');

/**
 * Generic Joi-based request validator. Accepts a schema object shaped like:
 *   { params: Joi.object({...}), query: Joi.object({...}), body: Joi.object({...}) }
 * Only the parts of the request that have a matching schema key are validated.
 * On success, the sanitized/coerced values (defaults applied, unknown keys stripped)
 * are written back onto req.params/query/body.
 */
const validate = (schema) => (req, res, next) => {
  const toValidate = {};
  ['params', 'query', 'body'].forEach((key) => {
    if (schema[key]) toValidate[key] = req[key];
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

  Object.assign(req, value);
  return next();
};

module.exports = validate;
