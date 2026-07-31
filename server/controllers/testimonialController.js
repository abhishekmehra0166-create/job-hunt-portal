const Testimonial = require('../models/Testimonial');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const listPublished = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 });
  return new ApiResponse(200, testimonials, 'Testimonials fetched.').send(res);
});

const listAll = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().sort({ displayOrder: 1, createdAt: -1 });
  return new ApiResponse(200, testimonials, 'All testimonials fetched.').send(res);
});

const createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.create({ ...req.body, createdBy: req.user._id });
  return new ApiResponse(201, testimonial, 'Testimonial created.').send(res);
});

const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!testimonial) throw ApiError.notFound('Testimonial not found.');
  return new ApiResponse(200, testimonial, 'Testimonial updated.').send(res);
});

const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw ApiError.notFound('Testimonial not found.');
  return new ApiResponse(200, null, 'Testimonial deleted.').send(res);
});

module.exports = { listPublished, listAll, createTestimonial, updateTestimonial, deleteTestimonial };
