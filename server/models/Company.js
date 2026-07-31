const mongoose = require('mongoose');
const slugify = require('slugify');
const { COMPANY_STATUS } = require('../utils/constants');

const companySchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // one company per recruiter
    },
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 150,
    },
    slug: { type: String, unique: true, index: true },
    logo: {
      url: { type: String },
      publicId: { type: String },
    },
    coverImage: {
      url: { type: String },
      publicId: { type: String },
    },
    description: { type: String, trim: true, maxlength: 3000 },
    industry: { type: String, trim: true },
    website: { type: String, trim: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    gst: { type: String, trim: true },

    status: {
      type: String,
      enum: Object.values(COMPANY_STATUS),
      default: COMPANY_STATUS.DRAFT,
    },
    rejectionReason: { type: String, trim: true },
    verifiedAt: { type: Date },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    isFeatured: { type: Boolean, default: false },

    // Denormalized counters, kept in sync via controller logic — avoids
    // expensive aggregation queries on every company-card render.
    totalJobsPosted: { type: Number, default: 0 },
    activeJobsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

companySchema.index({ name: 'text', description: 'text', industry: 'text' });
companySchema.index({ status: 1 });

companySchema.pre('save', function generateSlug(next) {
  if (this.isModified('name')) {
    this.slug = `${slugify(this.name, { lower: true, strict: true })}-${this._id.toString().slice(-6)}`;
  }
  next();
});

module.exports = mongoose.model('Company', companySchema);
