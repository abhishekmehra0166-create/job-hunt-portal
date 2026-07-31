const mongoose = require('mongoose');
const { ROLES } = require('../utils/constants');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    targetRoles: {
      type: [String],
      enum: Object.values(ROLES),
      default: [ROLES.CANDIDATE, ROLES.RECRUITER], // empty target list on the UI means "all"
    },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date, default: Date.now },
    endsAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

announcementSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
