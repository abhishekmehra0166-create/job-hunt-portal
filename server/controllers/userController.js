const streamifier = require('streamifier');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const cloudinary = require('../config/cloudinary');
const logActivity = require('../utils/logActivity');
const { ACTIVITY_ACTIONS } = require('../utils/constants');

const streamUpload = (buffer, folder, resourceType = 'image') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (err, result) => {
      if (result) resolve(result);
      else reject(err);
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });

// =====================================================================
// UPDATE PROFILE (bio, skills, education, experience, projects, etc.)
// =====================================================================
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name', 'phone', 'bio', 'location', 'skills', 'languages',
    'github', 'linkedin', 'portfolio', 'education', 'experience',
    'projects', 'certificates',
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  user.calculateProfileCompletion();
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, user.toSafeObject(), 'Profile updated successfully.').send(res);
});

// =====================================================================
// UPLOAD PROFILE PHOTO
// =====================================================================
const uploadProfilePhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image file provided.');

  const user = await User.findById(req.user._id);

  if (user.profilePhoto?.publicId) {
    await cloudinary.uploader.destroy(user.profilePhoto.publicId).catch(() => {});
  }

  const result = await streamUpload(req.file.buffer, 'job-hunt/profile-photos', 'image');
  user.profilePhoto = { url: result.secure_url, publicId: result.public_id };
  user.calculateProfileCompletion();
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, { profilePhoto: user.profilePhoto }, 'Profile photo updated.').send(res);
});

// =====================================================================
// RESUME — Upload / History / Delete / Set Default
// =====================================================================
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No resume file provided.');

  const extMap = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  };
  const fileType = extMap[req.file.mimetype];

  const result = await streamUpload(req.file.buffer, 'job-hunt/resumes', 'raw');

  const user = await User.findById(req.user._id);
  const isFirstResume = user.resumes.length === 0;

  user.resumes.push({
    url: result.secure_url,
    publicId: result.public_id,
    fileName: req.file.originalname,
    fileType,
    isDefault: isFirstResume,
  });
  user.calculateProfileCompletion();
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(201, user.resumes, 'Resume uploaded successfully.').send(res);
});

const getResumeHistory = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return new ApiResponse(200, user.resumes, 'Resume history fetched.').send(res);
});

const deleteResume = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;
  const user = await User.findById(req.user._id);

  const resume = user.resumes.id(resumeId);
  if (!resume) throw ApiError.notFound('Resume not found.');

  await cloudinary.uploader.destroy(resume.publicId, { resource_type: 'raw' }).catch(() => {});

  const wasDefault = resume.isDefault;
  resume.deleteOne();

  if (wasDefault && user.resumes.length > 0) {
    user.resumes[0].isDefault = true;
  }

  user.calculateProfileCompletion();
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, user.resumes, 'Resume deleted.').send(res);
});

const setDefaultResume = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;
  const user = await User.findById(req.user._id);

  const target = user.resumes.id(resumeId);
  if (!target) throw ApiError.notFound('Resume not found.');

  user.resumes.forEach((r) => {
    r.isDefault = r._id.toString() === resumeId;
  });
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, user.resumes, 'Default resume updated.').send(res);
});

// =====================================================================
// ACCOUNT — Deactivate / Delete
// =====================================================================
const deactivateAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  return new ApiResponse(200, null, 'Account deactivated. Log in again to reactivate.').send(res);
});

const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { password } = req.body;

  if (!(await user.comparePassword(password))) {
    throw ApiError.badRequest('Password is incorrect.');
  }

  await logActivity({ action: ACTIVITY_ACTIONS.ACCOUNT_DELETED, performedBy: user._id, performedByRole: user.role, req, description: `Account self-deleted: ${user.email}` });
  await user.deleteOne();

  return new ApiResponse(200, null, 'Account deleted successfully.').send(res);
});

// =====================================================================
// SAVED JOBS
// =====================================================================
const saveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const user = await User.findById(req.user._id);

  if (user.savedJobs.some((id) => id.toString() === jobId)) {
    throw ApiError.conflict('Job already saved.');
  }

  user.savedJobs.push(jobId);
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, user.savedJobs, 'Job saved.').send(res);
});

const removeSavedJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const user = await User.findById(req.user._id);

  user.savedJobs = user.savedJobs.filter((id) => id.toString() !== jobId);
  await user.save({ validateBeforeSave: false });

  return new ApiResponse(200, user.savedJobs, 'Job removed from saved list.').send(res);
});

const getSavedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'savedJobs',
    populate: { path: 'company', select: 'name logo' },
  });
  return new ApiResponse(200, user.savedJobs, 'Saved jobs fetched.').send(res);
});

const getRecentlyViewedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'recentlyViewedJobs.job',
    populate: { path: 'company', select: 'name logo' },
  });
  return new ApiResponse(200, user.recentlyViewedJobs, 'Recently viewed jobs fetched.').send(res);
});

// =====================================================================
// GET USER BY ID (used by recruiters viewing an applicant's profile)
// =====================================================================
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found.');
  return new ApiResponse(200, user.toSafeObject(), 'User fetched.').send(res);
});

module.exports = {
  updateProfile,
  uploadProfilePhoto,
  uploadResume,
  getResumeHistory,
  deleteResume,
  setDefaultResume,
  deactivateAccount,
  deleteAccount,
  saveJob,
  removeSavedJob,
  getSavedJobs,
  getRecentlyViewedJobs,
  getUserById,
};
