const Job = require('../models/Job');
const Company = require('../models/Company');
const User = require('../models/User');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const logActivity = require('../utils/logActivity');
const { JOB_STATUS, COMPANY_STATUS, ACTIVITY_ACTIONS } = require('../utils/constants');

// =====================================================================
// CREATE
// =====================================================================
const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company || company.status !== COMPANY_STATUS.VERIFIED) {
    throw ApiError.forbidden('Your company must be verified before you can post jobs.');
  }

  const {
    title, description, salary, experience, skills, location,
    workMode, employmentType, vacancies, deadline, benefits,
  } = req.body;

  if (new Date(deadline) <= new Date()) {
    throw ApiError.badRequest('Deadline must be a future date.');
  }

  const job = await Job.create({
    title, description, salary, experience, skills, location,
    workMode, employmentType, vacancies, deadline, benefits,
    recruiter: req.user._id,
    company: company._id,
    status: JOB_STATUS.ACTIVE,
  });

  company.totalJobsPosted += 1;
  company.activeJobsCount += 1;
  await company.save();

  await logActivity({ action: ACTIVITY_ACTIONS.JOB_CREATED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'Job', entityId: job._id }, req, description: `Job created: ${job.title}` });

  return new ApiResponse(201, job, 'Job posted successfully.').send(res);
});

// =====================================================================
// helper: ensure the job belongs to the requesting recruiter
// =====================================================================
const getOwnedJob = async (jobId, recruiterId) => {
  const job = await Job.findById(jobId);
  if (!job) throw ApiError.notFound('Job not found.');
  if (job.recruiter.toString() !== recruiterId.toString()) {
    throw ApiError.forbidden('You do not have permission to modify this job.');
  }
  return job;
};

// =====================================================================
// UPDATE
// =====================================================================
const updateJob = asyncHandler(async (req, res) => {
  const job = await getOwnedJob(req.params.id, req.user._id);

  const allowedFields = [
    'title', 'description', 'salary', 'experience', 'skills', 'location',
    'workMode', 'employmentType', 'vacancies', 'deadline', 'benefits',
  ];
  allowedFields.forEach((f) => {
    if (req.body[f] !== undefined) job[f] = req.body[f];
  });

  await job.save();

  await logActivity({ action: ACTIVITY_ACTIONS.JOB_UPDATED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'Job', entityId: job._id }, req, description: `Job updated: ${job.title}` });

  return new ApiResponse(200, job, 'Job updated successfully.').send(res);
});

// =====================================================================
// DELETE
// =====================================================================
const deleteJob = asyncHandler(async (req, res) => {
  const job = await getOwnedJob(req.params.id, req.user._id);

  await Application.deleteMany({ job: job._id });
  await job.deleteOne();

  await Company.findByIdAndUpdate(job.company, { $inc: { activeJobsCount: job.status === JOB_STATUS.ACTIVE ? -1 : 0 } });

  await logActivity({ action: ACTIVITY_ACTIONS.JOB_DELETED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Job deleted: ${job.title}` });

  return new ApiResponse(200, null, 'Job deleted successfully.').send(res);
});

// =====================================================================
// STATUS TRANSITIONS — pause / reopen / close / archive
// =====================================================================
const changeJobStatus = (newStatus) =>
  asyncHandler(async (req, res) => {
    const job = await getOwnedJob(req.params.id, req.user._id);
    const wasActive = job.status === JOB_STATUS.ACTIVE;
    const willBeActive = newStatus === JOB_STATUS.ACTIVE;

    job.status = newStatus;
    await job.save();

    if (wasActive !== willBeActive) {
      await Company.findByIdAndUpdate(job.company, { $inc: { activeJobsCount: willBeActive ? 1 : -1 } });
    }

    await logActivity({ action: ACTIVITY_ACTIONS.JOB_STATUS_CHANGED, performedBy: req.user._id, performedByRole: req.user.role, targetEntity: { entityType: 'Job', entityId: job._id }, req, description: `Job "${job.title}" status changed to ${newStatus}` });

    return new ApiResponse(200, job, `Job ${newStatus} successfully.`).send(res);
  });

// =====================================================================
// DUPLICATE
// =====================================================================
const duplicateJob = asyncHandler(async (req, res) => {
  const original = await getOwnedJob(req.params.id, req.user._id);

  const clone = original.toObject();
  delete clone._id;
  delete clone.createdAt;
  delete clone.updatedAt;
  delete clone.applicationsCount;
  delete clone.viewsCount;

  const job = await Job.create({
    ...clone,
    title: `${original.title} (Copy)`,
    status: JOB_STATUS.DRAFT,
    duplicatedFrom: original._id,
  });

  return new ApiResponse(201, job, 'Job duplicated successfully.').send(res);
});

// =====================================================================
// GET RECRUITER'S OWN JOBS
// =====================================================================
const getMyJobs = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { recruiter: req.user._id };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('company', 'name logo').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Job.countDocuments(filter),
  ]);

  return new ApiResponse(200, jobs, 'Jobs fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

// =====================================================================
// PUBLIC SEARCH — keyword, company, location, skills, experience, salary,
// work mode, employment type, sorting, pagination
// =====================================================================
const searchJobs = asyncHandler(async (req, res) => {
  const {
    keyword, location, skills, workMode, employmentType,
    minExperience, maxSalary, minSalary, company,
    sort = 'newest', page = 1, limit = 12,
  } = req.query;

  const filter = { status: JOB_STATUS.ACTIVE, deadline: { $gte: new Date() } };

  if (keyword) filter.$text = { $search: keyword };
  if (location) filter.location = { $regex: location, $options: 'i' };
  if (skills) filter.skills = { $in: skills.split(',').map((s) => s.trim()) };
  if (workMode) filter.workMode = { $in: workMode.split(',') };
  if (employmentType) filter.employmentType = { $in: employmentType.split(',') };
  if (company) filter.company = company;
  if (minExperience) filter['experience.min'] = { $lte: Number(minExperience) };
  if (minSalary || maxSalary) {
    filter['salary.max'] = {};
    if (minSalary) filter['salary.max'].$gte = Number(minSalary);
    if (maxSalary) filter['salary.min'] = { $lte: Number(maxSalary) };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    salary_high: { 'salary.max': -1 },
  };

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate('company', 'name logo industry')
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(Number(limit)),
    Job.countDocuments(filter),
  ]);

  return new ApiResponse(200, jobs, 'Jobs fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

// =====================================================================
// GET SINGLE JOB (public, increments view count, tracks recently-viewed)
// =====================================================================
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('company').populate('recruiter', 'name email');
  if (!job) throw ApiError.notFound('Job not found.');

  job.viewsCount += 1;
  await job.save();

  if (req.user) {
    const user = await User.findById(req.user._id);
    user.recentlyViewedJobs = user.recentlyViewedJobs.filter((rv) => rv.job.toString() !== job._id.toString());
    user.recentlyViewedJobs.unshift({ job: job._id, viewedAt: new Date() });
    user.recentlyViewedJobs = user.recentlyViewedJobs.slice(0, 20);
    await user.save({ validateBeforeSave: false });
  }

  return new ApiResponse(200, job, 'Job fetched.').send(res);
});

module.exports = {
  createJob,
  updateJob,
  deleteJob,
  pauseJob: changeJobStatus(JOB_STATUS.PAUSED),
  reopenJob: changeJobStatus(JOB_STATUS.ACTIVE),
  closeJob: changeJobStatus(JOB_STATUS.CLOSED),
  archiveJob: changeJobStatus(JOB_STATUS.ARCHIVED),
  duplicateJob,
  getMyJobs,
  searchJobs,
  getJobById,
};
