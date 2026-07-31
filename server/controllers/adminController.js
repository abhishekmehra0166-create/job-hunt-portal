const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const sendEmail = require('../utils/emailService');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');
const {
  ROLES, RECRUITER_STATUS, COMPANY_STATUS, JOB_STATUS,
  ACTIVITY_ACTIONS, NOTIFICATION_TYPE,
} = require('../utils/constants');

// =====================================================================
// RECRUITER APPROVAL
// =====================================================================
const getPendingRecruiters = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { role: ROLES.RECRUITER, recruiterStatus: RECRUITER_STATUS.PENDING, isEmailVerified: true };

  const skip = (Number(page) - 1) * Number(limit);
  const [recruiters, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  return new ApiResponse(200, recruiters, 'Pending recruiters fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const approveRecruiter = asyncHandler(async (req, res) => {
  const recruiter = await User.findOne({ _id: req.params.id, role: ROLES.RECRUITER });
  if (!recruiter) throw ApiError.notFound('Recruiter not found.');

  recruiter.recruiterStatus = RECRUITER_STATUS.APPROVED;
  recruiter.recruiterRejectionReason = undefined;
  await recruiter.save({ validateBeforeSave: false });

  await sendEmail({
    to: recruiter.email,
    subject: 'Your Job Hunt recruiter account has been approved',
    template: 'recruiterApproved',
    data: { name: recruiter.name, loginUrl: `${process.env.CLIENT_URL}/login` },
  });

  await createNotification({ recipient: recruiter._id, type: NOTIFICATION_TYPE.APPROVAL, title: 'Account approved', message: 'Your recruiter account has been approved. You can now log in.', link: '/login' });

  await logActivity({ action: ACTIVITY_ACTIONS.RECRUITER_APPROVED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'User', entityId: recruiter._id }, req, description: `Approved recruiter: ${recruiter.email}` });

  return new ApiResponse(200, recruiter.toSafeObject(), 'Recruiter approved successfully.').send(res);
});

const rejectRecruiter = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason) throw ApiError.badRequest('Rejection reason is required.');

  const recruiter = await User.findOne({ _id: req.params.id, role: ROLES.RECRUITER });
  if (!recruiter) throw ApiError.notFound('Recruiter not found.');

  recruiter.recruiterStatus = RECRUITER_STATUS.REJECTED;
  recruiter.recruiterRejectionReason = reason;
  await recruiter.save({ validateBeforeSave: false });

  await sendEmail({ to: recruiter.email, subject: 'Update on your Job Hunt recruiter application', template: 'recruiterRejected', data: { name: recruiter.name, reason } });
  await createNotification({ recipient: recruiter._id, type: NOTIFICATION_TYPE.REJECTION, title: 'Application rejected', message: reason });

  await logActivity({ action: ACTIVITY_ACTIONS.RECRUITER_REJECTED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'User', entityId: recruiter._id }, req, description: `Rejected recruiter: ${recruiter.email} — ${reason}` });

  return new ApiResponse(200, recruiter.toSafeObject(), 'Recruiter rejected.').send(res);
});

// =====================================================================
// COMPANY VERIFICATION
// =====================================================================
const getPendingCompanies = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { status: COMPANY_STATUS.SUBMITTED };

  const skip = (Number(page) - 1) * Number(limit);
  const [companies, total] = await Promise.all([
    Company.find(filter).populate('recruiter', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Company.countDocuments(filter),
  ]);

  return new ApiResponse(200, companies, 'Pending companies fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const verifyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).populate('recruiter', 'name email');
  if (!company) throw ApiError.notFound('Company not found.');

  company.status = COMPANY_STATUS.VERIFIED;
  company.rejectionReason = undefined;
  company.verifiedAt = new Date();
  company.verifiedBy = req.user._id;
  await company.save();

  await sendEmail({ to: company.recruiter.email, subject: 'Your company has been verified', template: 'companyVerified', data: { name: company.recruiter.name, companyName: company.name } });
  await createNotification({ recipient: company.recruiter._id, type: NOTIFICATION_TYPE.COMPANY_VERIFIED, title: 'Company verified', message: `${company.name} has been verified. You can now post jobs.` });

  await logActivity({ action: ACTIVITY_ACTIONS.COMPANY_VERIFIED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'Company', entityId: company._id }, req, description: `Verified company: ${company.name}` });

  return new ApiResponse(200, company, 'Company verified successfully.').send(res);
});

const rejectCompany = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason) throw ApiError.badRequest('Rejection reason is required.');

  const company = await Company.findById(req.params.id).populate('recruiter', 'name email');
  if (!company) throw ApiError.notFound('Company not found.');

  company.status = COMPANY_STATUS.REJECTED;
  company.rejectionReason = reason;
  await company.save();

  await sendEmail({ to: company.recruiter.email, subject: 'Company verification update', template: 'companyRejected', data: { name: company.recruiter.name, companyName: company.name, reason } });
  await createNotification({ recipient: company.recruiter._id, type: NOTIFICATION_TYPE.REJECTION, title: 'Company verification rejected', message: reason });

  await logActivity({ action: ACTIVITY_ACTIONS.COMPANY_REJECTED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'Company', entityId: company._id }, req, description: `Rejected company: ${company.name} — ${reason}` });

  return new ApiResponse(200, company, 'Company rejected.').send(res);
});

const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) throw ApiError.notFound('Company not found.');
  await Job.deleteMany({ company: company._id });
  return new ApiResponse(200, null, 'Company and its jobs deleted.').send(res);
});

// =====================================================================
// USER MANAGEMENT
// =====================================================================
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  return new ApiResponse(200, users, 'Users fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const blockUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true, blockedReason: reason }, { new: true });
  if (!user) throw ApiError.notFound('User not found.');

  await logActivity({ action: ACTIVITY_ACTIONS.ACCOUNT_BLOCKED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'User', entityId: user._id }, req, description: `Blocked user: ${user.email}` });

  return new ApiResponse(200, user.toSafeObject(), 'User blocked.').send(res);
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false, blockedReason: undefined }, { new: true });
  if (!user) throw ApiError.notFound('User not found.');

  await logActivity({ action: ACTIVITY_ACTIONS.ACCOUNT_UNBLOCKED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'User', entityId: user._id }, req, description: `Unblocked user: ${user.email}` });

  return new ApiResponse(200, user.toSafeObject(), 'User unblocked.').send(res);
});

const deleteUserByAdmin = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw ApiError.notFound('User not found.');

  await logActivity({ action: ACTIVITY_ACTIONS.ACCOUNT_DELETED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Admin deleted user: ${user.email}` });

  return new ApiResponse(200, null, 'User deleted.').send(res);
});

// =====================================================================
// JOB MANAGEMENT (admin oversight)
// =====================================================================
const getAllJobsAdmin = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('company', 'name').populate('recruiter', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Job.countDocuments(filter),
  ]);

  return new ApiResponse(200, jobs, 'Jobs fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const deleteJobAdmin = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) throw ApiError.notFound('Job not found.');
  await Application.deleteMany({ job: job._id });

  await logActivity({ action: ACTIVITY_ACTIONS.JOB_DELETED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Admin deleted job: ${job.title}` });

  return new ApiResponse(200, null, 'Job deleted.').send(res);
});

const closeJobAdmin = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { status: JOB_STATUS.CLOSED }, { new: true });
  if (!job) throw ApiError.notFound('Job not found.');

  await logActivity({ action: ACTIVITY_ACTIONS.JOB_STATUS_CHANGED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Admin closed job: ${job.title}` });

  return new ApiResponse(200, job, 'Job closed.').send(res);
});

// =====================================================================
// APPLICATIONS (admin read-only oversight)
// =====================================================================
const getAllApplicationsAdmin = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate('job', 'title')
      .populate('candidate', 'name email')
      .populate('company', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(filter),
  ]);

  return new ApiResponse(200, applications, 'Applications fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

// =====================================================================
// ACTIVITY LOGS
// =====================================================================
const getActivityLogs = asyncHandler(async (req, res) => {
  const { action, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (action) filter.action = action;

  const skip = (Number(page) - 1) * Number(limit);
  const [logs, total] = await Promise.all([
    ActivityLog.find(filter).populate('performedBy', 'name email role').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    ActivityLog.countDocuments(filter),
  ]);

  return new ApiResponse(200, logs, 'Activity logs fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

// =====================================================================
// ANALYTICS — dashboard stats + charts
// =====================================================================
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalUsers, totalRecruiters, totalCandidates, pendingRecruiters,
    totalJobs, activeJobs, expiredJobs,
    totalApplications, totalCompanies, pendingCompanies,
  ] = await Promise.all([
    User.countDocuments({ role: { $ne: ROLES.SUPER_ADMIN } }),
    User.countDocuments({ role: ROLES.RECRUITER }),
    User.countDocuments({ role: ROLES.CANDIDATE }),
    User.countDocuments({ role: ROLES.RECRUITER, recruiterStatus: RECRUITER_STATUS.PENDING }),
    Job.countDocuments(),
    Job.countDocuments({ status: JOB_STATUS.ACTIVE, deadline: { $gte: now } }),
    Job.countDocuments({ $or: [{ status: JOB_STATUS.EXPIRED }, { deadline: { $lt: now } }] }),
    Application.countDocuments(),
    Company.countDocuments(),
    Company.countDocuments({ status: COMPANY_STATUS.SUBMITTED }),
  ]);

  // Monthly registrations for the last 6 months (candidates + recruiters)
  const monthlyRegistrations = await User.aggregate([
    { $match: { role: { $ne: ROLES.SUPER_ADMIN }, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  return new ApiResponse(200, {
    totals: {
      users: totalUsers,
      recruiters: totalRecruiters,
      candidates: totalCandidates,
      pendingRecruiters,
      jobs: totalJobs,
      activeJobs,
      expiredJobs,
      applications: totalApplications,
      companies: totalCompanies,
      pendingCompanies,
    },
    monthlyRegistrations,
  }, 'Dashboard analytics fetched.').send(res);
});

// =====================================================================
// SYSTEM SETTINGS — banners, featured companies, general config
// =====================================================================
const SystemSettings = require('../models/SystemSettings');

const getSettings = asyncHandler(async (req, res) => {
  const settings = await SystemSettings.getSettings();
  return new ApiResponse(200, settings, 'Settings fetched.').send(res);
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SystemSettings.getSettings();
  Object.assign(settings, req.body);
  await settings.save();
  return new ApiResponse(200, settings, 'Settings updated.').send(res);
});

const setFeaturedCompanies = asyncHandler(async (req, res) => {
  const { companyIds } = req.body;
  const settings = await SystemSettings.getSettings();
  settings.featuredCompanies = companyIds;
  await settings.save();
  await Company.updateMany({}, { isFeatured: false });
  await Company.updateMany({ _id: { $in: companyIds } }, { isFeatured: true });
  return new ApiResponse(200, settings, 'Featured companies updated.').send(res);
});

module.exports = {
  getPendingRecruiters,
  approveRecruiter,
  rejectRecruiter,
  getPendingCompanies,
  verifyCompany,
  rejectCompany,
  deleteCompany,
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUserByAdmin,
  getAllJobsAdmin,
  deleteJobAdmin,
  closeJobAdmin,
  getAllApplicationsAdmin,
  getActivityLogs,
  getDashboardAnalytics,
  getSettings,
  updateSettings,
  setFeaturedCompanies,
};
