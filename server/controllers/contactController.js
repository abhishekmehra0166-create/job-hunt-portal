const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const contactMessage = await ContactMessage.create({ name, email, subject, message });
  return new ApiResponse(201, contactMessage, 'Message sent. We will get back to you soon.').send(res);
});

const listMessages = asyncHandler(async (req, res) => {
  const { isResolved, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (isResolved !== undefined) filter.isResolved = isResolved === 'true';

  const skip = (Number(page) - 1) * Number(limit);
  const [messages, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    ContactMessage.countDocuments(filter),
  ]);

  return new ApiResponse(200, messages, 'Messages fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const markResolved = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { isResolved: true, isRead: true, respondedBy: req.user._id },
    { new: true }
  );
  if (!message) throw ApiError.notFound('Message not found.');
  return new ApiResponse(200, message, 'Message marked as resolved.').send(res);
});

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) throw ApiError.notFound('Message not found.');
  return new ApiResponse(200, null, 'Message deleted.').send(res);
});

module.exports = { submitMessage, listMessages, markResolved, deleteMessage };
