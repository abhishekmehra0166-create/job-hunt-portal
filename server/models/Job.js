const mongoose = require('mongoose');
const { JOB_STATUS, EMPLOYMENT_TYPE, WORK_MODE } = require('../utils/constants');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: 8000,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },

    // ---------- Compensation & experience ----------
    salary: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      isNegotiable: { type: Boolean, default: false },
      currency: { type: String, default: 'INR' },
    },
    experience: {
      min: { type: Number, min: 0, default: 0 },
      max: { type: Number, min: 0 },
    },

    skills: [{ type: String, trim: true }],
    location: { type: String, trim: true, required: true },
    workMode: {
      type: String,
      enum: Object.values(WORK_MODE),
      required: true,
      default: WORK_MODE.ONSITE,
    },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      required: true,
      default: EMPLOYMENT_TYPE.FULL_TIME,
    },
    vacancies: { type: Number, min: 1, default: 1 },
    deadline: { type: Date, required: true },
    benefits: [{ type: String, trim: true }],

    status: {
      type: String,
      enum: Object.values(JOB_STATUS),
      default: JOB_STATUS.ACTIVE,
    },

    // Duplicating a job copies these fields from the source and clears applications
    duplicatedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },

    // Denormalized counters, updated alongside Application writes
    applicationsCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ---------------- Indexes for search/filter/sort ----------------
jobSchema.index({ title: 'text', description: 'text', skills: 'text', location: 'text' });
jobSchema.index({ status: 1, deadline: 1 });
jobSchema.index({ company: 1 });
jobSchema.index({ recruiter: 1 });
jobSchema.index({ workMode: 1, employmentType: 1 });
jobSchema.index({ 'salary.max': -1 });
jobSchema.index({ createdAt: -1 });

// Virtual: whether the job's deadline has passed
jobSchema.virtual('isExpired').get(function isExpired() {
  return this.deadline < new Date();
});

jobSchema.set('toJSON', { virtuals: true });
jobSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Job', jobSchema);
