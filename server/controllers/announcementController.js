const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { NOTIFICATION_TYPE } = require('../utils/constants');

// Active announcements targeted at the logged-in user's role
const getActiveForMe = asyncHandler(async (req, res) => {
  const now = new Date();
  const announcements = await Announcement.find({
    isActive: true,
    startsAt: { $lte: now },
    $or: [{ endsAt: null }, { endsAt: { $gte: now } }],
    targetRoles: req.user.role,
  }).sort({ createdAt: -1 });

  return new ApiResponse(200, announcements, 'Active announcements fetched.').send(res);
});

const listAll = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 });
  return new ApiResponse(200, announcements, 'All announcements fetched.').send(res);
});

// Creates the announcement AND fans it out as an in-app notification to
// every user matching the target roles (empty targetRoles = everyone).
const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, targetRoles, startsAt, endsAt } = req.body;

  const announcement = await Announcement.create({
    title, message, targetRoles, startsAt, endsAt, createdBy: req.user._id,
  });

  const userFilter = targetRoles?.length ? { role: { $in: targetRoles } } : {};
  const recipients = await User.find(userFilter).select('_id');

  const notificationDocs = recipients.map((u) => ({
    recipient: u._id,
    type: NOTIFICATION_TYPE.ANNOUNCEMENT,
    title,
    message,
  }));
  if (notificationDocs.length) await Notification.insertMany(notificationDocs);

  return new ApiResponse(201, announcement, `Announcement sent to ${recipients.length} users.`).send(res);
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!announcement) throw ApiError.notFound('Announcement not found.');
  return new ApiResponse(200, announcement, 'Announcement updated.').send(res);
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id);
  if (!announcement) throw ApiError.notFound('Announcement not found.');
  return new ApiResponse(200, null, 'Announcement deleted.').send(res);
});

module.exports = { getActiveForMe, listAll, createAnnouncement, updateAnnouncement, deleteAnnouncement };
