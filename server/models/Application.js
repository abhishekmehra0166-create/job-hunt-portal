const mongoose = require('mongoose');
const { APPLICATION_STATUS } = require('../utils/constants');

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: Object.values(APPLICATION_STATUS), required: true },
    note: { type: String, trim: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    date: { type: Date },
    time: { type: String }, // e.g. "10:30 AM"
    location: { type: String, trim: true },
    meetLink: { type: String, trim: true },
    message: { type: String, trim: true, maxlength: 1000 },
    scheduledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },

    resume: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
      fileName: { type: String, required: true },
    },
    coverLetter: { type: String, trim: true, maxlength: 3000 },

    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.APPLIED,
    },
    timeline: [timelineEntrySchema],

    interview: interviewSchema,

    recruiterNotes: [
      {
        note: { type: String, trim: true, maxlength: 2000 },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        addedAt: { type: Date, default: Date.now },
      },
    ],

    withdrawnAt: { type: Date },
  },
  { timestamps: true }
);

// Prevent duplicate applications from the same candidate to the same job
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
applicationSchema.index({ candidate: 1, createdAt: -1 });
applicationSchema.index({ recruiter: 1, status: 1 });
applicationSchema.index({ company: 1 });

module.exports = mongoose.model('Application', applicationSchema);
