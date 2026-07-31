const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const getMyNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const filter = { recipient: req.user._id };
  if (unreadOnly === 'true') filter.isRead = false;

  const skip = (Number(page) - 1) * Number(limit);
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  return new ApiResponse(200, notifications, 'Notifications fetched.', {
    total,
    unreadCount,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  }).send(res);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  if (!notification) throw ApiError.notFound('Notification not found.');
  return new ApiResponse(200, notification, 'Marked as read.').send(res);
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
  return new ApiResponse(200, null, 'All notifications marked as read.').send(res);
});

const deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  if (!result) throw ApiError.notFound('Notification not found.');
  return new ApiResponse(200, null, 'Notification deleted.').send(res);
});

module.exports = { getMyNotifications, markAsRead, markAllAsRead, deleteNotification };
