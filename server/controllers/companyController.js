const streamifier = require('streamifier');
const Company = require('../models/Company');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const cloudinary = require('../config/cloudinary');
const logActivity = require('../utils/logActivity');
const { COMPANY_STATUS, ACTIVITY_ACTIONS } = require('../utils/constants');

const streamUpload = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (err, result) => {
      if (result) resolve(result);
      else reject(err);
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });

// =====================================================================
// CREATE OR UPDATE (recruiter's own company; one per recruiter)
// =====================================================================
const upsertCompany = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name', 'description', 'industry', 'website', 'email', 'phone', 'address', 'linkedin', 'gst',
  ];
  const payload = {};
  allowedFields.forEach((f) => {
    if (req.body[f] !== undefined) payload[f] = req.body[f];
  });

  let company = await Company.findOne({ recruiter: req.user._id });

  if (company) {
    if ([COMPANY_STATUS.SUBMITTED, COMPANY_STATUS.VERIFIED].includes(company.status)) {
      // Editing a submitted/verified company profile resets it to draft for re-review
      payload.status = COMPANY_STATUS.DRAFT;
    }
    Object.assign(company, payload);
    await company.save();
  } else {
    company = await Company.create({ ...payload, recruiter: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { company: company._id });
  }

  return new ApiResponse(200, company, 'Company profile saved.').send(res);
});

const submitForVerification = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company) throw ApiError.notFound('Create a company profile before submitting for verification.');

  if (!company.name || !company.description || !company.industry) {
    throw ApiError.badRequest('Please complete company name, description, and industry before submitting.');
  }

  company.status = COMPANY_STATUS.SUBMITTED;
  await company.save();

  await logActivity({ action: ACTIVITY_ACTIONS.COMPANY_SUBMITTED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Company submitted for verification: ${company.name}` });

  return new ApiResponse(200, company, 'Company submitted for admin verification.').send(res);
});

const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image provided.');
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company) throw ApiError.notFound('Company profile not found.');

  if (company.logo?.publicId) await cloudinary.uploader.destroy(company.logo.publicId).catch(() => {});

  const result = await streamUpload(req.file.buffer, 'job-hunt/company-logos');
  company.logo = { url: result.secure_url, publicId: result.public_id };
  await company.save();

  return new ApiResponse(200, { logo: company.logo }, 'Logo uploaded.').send(res);
});

const uploadCoverImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image provided.');
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company) throw ApiError.notFound('Company profile not found.');

  if (company.coverImage?.publicId) await cloudinary.uploader.destroy(company.coverImage.publicId).catch(() => {});

  const result = await streamUpload(req.file.buffer, 'job-hunt/company-covers');
  company.coverImage = { url: result.secure_url, publicId: result.public_id };
  await company.save();

  return new ApiResponse(200, { coverImage: company.coverImage }, 'Cover image uploaded.').send(res);
});

// =====================================================================
// READ
// =====================================================================
const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiter: req.user._id });
  return new ApiResponse(200, company, 'Company fetched.').send(res);
});

const getCompanyBySlug = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug, status: COMPANY_STATUS.VERIFIED });
  if (!company) throw ApiError.notFound('Company not found.');
  return new ApiResponse(200, company, 'Company fetched.').send(res);
});

const listCompanies = asyncHandler(async (req, res) => {
  const { search, industry, page = 1, limit = 12 } = req.query;

  const filter = { status: COMPANY_STATUS.VERIFIED };
  if (search) filter.$text = { $search: search };
  if (industry) filter.industry = industry;

  const skip = (Number(page) - 1) * Number(limit);
  const [companies, total] = await Promise.all([
    Company.find(filter).sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
    Company.countDocuments(filter),
  ]);

  return new ApiResponse(200, companies, 'Companies fetched.', {
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  }).send(res);
});

module.exports = {
  upsertCompany,
  submitForVerification,
  uploadLogo,
  uploadCoverImage,
  getMyCompany,
  getCompanyBySlug,
  listCompanies,
};
