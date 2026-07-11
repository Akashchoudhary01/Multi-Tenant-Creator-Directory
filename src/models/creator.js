const mongoose = require('mongoose');


const agencyLinkSchema = new mongoose.Schema(
  {
    agency: { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
    notes: { type: String, default: '', maxlength: 2000 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    linkedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);


const creatorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 150 },
    email: { type: String, trim: true, lowercase: true, default: '' },
    platform: {
      type: String,
      enum: ['instagram', 'youtube', 'tiktok', 'twitter', 'twitch', 'other'],
      required: true,
    },
    handle: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    category: { type: String, trim: true, default: 'general', maxlength: 60 },
    followersCount: { type: Number, default: 0, min: 0 },
    bio: { type: String, default: '', maxlength: 1000 },
    agencyLinks: { type: [agencyLinkSchema], default: [] },
  },
  { timestamps: true }
);

// A given handle is unique per platform (this is the "real world identity" of the creator).
creatorSchema.index({ platform: 1, handle: 1 }, { unique: true });
// Speeds up the tenant-scoped queries that are the backbone of every creator endpoint.
creatorSchema.index({ 'agencyLinks.agency': 1 });
// Supports the `search` query filter.
creatorSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('Creator', creatorSchema);
