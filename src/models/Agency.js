const mongoose = require('mongoose');

/**
 * Plan -> max number of creators an agency (tenant) may link to itself.
 * `Infinity` is JSON-serialization-safe here because it is only ever used
 * server-side inside comparisons, never sent directly in a response body.
 */
const PLAN_LIMITS = {
  free: 5,
  pro: Infinity,
};

const agencySchema = new mongoose.Schema(
  {
    name: {
       type: String,
        required: true,
         trim: true,
          minlength: 2,
           maxlength: 120 },
    plan: { type: String,
       enum: ['free', 'pro'],
        default: 'free' },
  },
  { timestamps: true }
);

/** Returns the max number of creators this agency's plan allows. */
agencySchema.methods.getCreatorLimit = function getCreatorLimit() {
  return PLAN_LIMITS[this.plan] ?? PLAN_LIMITS.free;
};

agencySchema.statics.PLAN_LIMITS = PLAN_LIMITS;

module.exports = mongoose.model('Agency', agencySchema);
