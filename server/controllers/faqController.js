const Faq = require('../models/Faq');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const listPublished = asyncHandler(async (req, res) => {
  const faqs = await Faq.find({ isPublished: true }).sort({ category: 1, displayOrder: 1 });
  return new ApiResponse(200, faqs, 'FAQs fetched.').send(res);
});

const listAll = asyncHandler(async (req, res) => {
  const faqs = await Faq.find().sort({ category: 1, displayOrder: 1 });
  return new ApiResponse(200, faqs, 'All FAQs fetched.').send(res);
});

const createFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.create({ ...req.body, createdBy: req.user._id });
  return new ApiResponse(201, faq, 'FAQ created.').send(res);
});

const updateFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!faq) throw ApiError.notFound('FAQ not found.');
  return new ApiResponse(200, faq, 'FAQ updated.').send(res);
});

const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndDelete(req.params.id);
  if (!faq) throw ApiError.notFound('FAQ not found.');
  return new ApiResponse(200, null, 'FAQ deleted.').send(res);
});

module.exports = { listPublished, listAll, createFaq, updateFaq, deleteFaq };
