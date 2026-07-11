const mongoose = require('mongoose');

/**
 * Three roles, increasing privilege:
 *  - member: read-only access to the agency's creators/users
 *  - admin:  can manage creators and invite/manage non-owner users
 *  - owner:  full control, including deleting the agency and managing other owners
 */
const ROLES = ['owner', 'admin', 'member'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, enum: ROLES, default: 'member' },
    // Every user belongs to exactly one agency (tenant). This is the field
    // that all tenant-isolation logic for users is built around.
    agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true, index: true },
  },
  { timestamps: true }
);

// A given email may only be used once per agency (but can be reused across agencies,
// since agencies are fully isolated tenants).
userSchema.index({ email: 1, agency: 1 }, { unique: true });

userSchema.statics.ROLES = ROLES;

module.exports = mongoose.model('User', userSchema);
