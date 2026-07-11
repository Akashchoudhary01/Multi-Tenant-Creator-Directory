const mongoose = require('mongoose');

/**
 * An "agencyLink" represents the relationship between a single global Creator
 * document and one agency (tenant) that has added that creator to their roster.
 * All per-agency-private data (notes, status, who added them, when) lives here,
 * scoped to a single agency, so it can never leak to another tenant.
 */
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

/**
 * Creators are stored once globally (so the same real-world creator isn't duplicated
 * every time a different agency adds them) but are only ever exposed to a requesting
 * agency through the `agencyLinks` entry that matches that agency's id. The service
 * layer (see creator.service.js#serializeForAgency) is responsible for stripping out
 * every other agency's link data before a response is sent.
 */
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
