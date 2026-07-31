const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const sendEmail = require('../utils/emailService');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');
const { APPLICATION_STATUS, JOB_STATUS, ACTIVITY_ACTIONS, NOTIFICATION_TYPE } = require('../utils/constants');

// =====================================================================
// APPLY
// =====================================================================
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { resumeId, coverLetter } = req.body;

  const job = await Job.findById(jobId);
  if (!job) throw ApiError.notFound('Job not found.');
  if (job.status !== JOB_STATUS.ACTIVE || job.deadline < new Date()) {
    throw ApiError.badRequest('This job is no longer accepting applications.');
  }

  const existing = await Application.findOne({ job: jobId, candidate: req.user._id });
  if (existing) throw ApiError.conflict('You have already applied to this job.');

  const candidate = await User.findById(req.user._id);
  const resume = resumeId
    ? candidate.resumes.id(resumeId)
    : candidate.resumes.find((r) => r.isDefault) || candidate.resumes[0];

  if (!resume) throw ApiError.badRequest('Please upload a resume before applying.');

  const application = await Application.create({
    job: job._id,
    candidate: req.user._id,
    recruiter: job.recruiter,
    company: job.company,
    resume: { url: resume.url, publicId: resume.publicId, fileName: resume.fileName },
    coverLetter,
    timeline: [{ status: APPLICATION_STATUS.APPLIED, changedBy: req.user._id }],
  });

  job.applicationsCount += 1;
  await job.save();

  await sendEmail({
    to: candidate.email,
    subject: `Application submitted: ${job.title}`,
    template: 'applicationSubmitted',
    data: { name: candidate.name, jobTitle: job.title, companyName: (await job.populate('company')).company.name },
  });

  await createNotification({
    recipient: job.recruiter,
    type: NOTIFICATION_TYPE.APPLICATION,
    title: 'New application received',
    message: `${candidate.name} applied for ${job.title}`,
    link: `/recruiter/jobs/${job._id}/applicants`,
    relatedEntity: { entityType: 'Application', entityId: application._id },
  });

  await logActivity({ action: ACTIVITY_ACTIONS.APPLICATION_SUBMITTED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Applied to job: ${job.title}` });

  return new ApiResponse(201, application, 'Application submitted successfully.').send(res);
});

// =====================================================================
// WITHDRAW
// =====================================================================
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, candidate: req.user._id });
  if (!application) throw ApiError.notFound('Application not found.');

  if ([APPLICATION_STATUS.SELECTED, APPLICATION_STATUS.WITHDRAWN].includes(application.status)) {
    throw ApiError.badRequest(`Cannot withdraw an application that is already ${application.status}.`);
  }

  application.status = APPLICATION_STATUS.WITHDRAWN;
  application.withdrawnAt = new Date();
  application.timeline.push({ status: APPLICATION_STATUS.WITHDRAWN, changedBy: req.user._id });
  await application.save();

  await logActivity({ action: ACTIVITY_ACTIONS.APPLICATION_WITHDRAWN, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Withdrew application: ${application._id}` });

  return new ApiResponse(200, application, 'Application withdrawn.').send(res);
});

// =====================================================================
// CANDIDATE — track applications
// =====================================================================
const getMyApplications = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { candidate: req.user._id };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate({ path: 'job', select: 'title location employmentType workMode' })
      .populate('company', 'name logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(filter),
  ]);

  return new ApiResponse(200, applications, 'Applications fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('job')
    .populate('company', 'name logo')
    .populate('candidate', 'name email phone profilePhoto skills location');

  if (!application) throw ApiError.notFound('Application not found.');

  const isOwnerCandidate = application.candidate._id.toString() === req.user._id.toString();
  const isOwnerRecruiter = application.recruiter.toString() === req.user._id.toString();
  if (!isOwnerCandidate && !isOwnerRecruiter) throw ApiError.forbidden('You cannot view this application.');

  // First recruiter view marks it as "viewed"
  if (isOwnerRecruiter && application.status === APPLICATION_STATUS.APPLIED) {
    application.status = APPLICATION_STATUS.VIEWED;
    application.timeline.push({ status: APPLICATION_STATUS.VIEWED, changedBy: req.user._id });
    await application.save();
  }

  return new ApiResponse(200, application, 'Application fetched.').send(res);
});

// =====================================================================
// RECRUITER — list applicants for a job
// =====================================================================
const getJobApplicants = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status, page = 1, limit = 20 } = req.query;

  const job = await Job.findById(jobId);
  if (!job) throw ApiError.notFound('Job not found.');
  if (job.recruiter.toString() !== req.user._id.toString()) throw ApiError.forbidden('Not your job posting.');

  const filter = { job: jobId };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate('candidate', 'name email phone profilePhoto skills location profileCompletion')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(filter),
  ]);

  return new ApiResponse(200, applications, 'Applicants fetched.', { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }).send(res);
});

// =====================================================================
// RECRUITER — update application status (shortlist / select / reject / etc.)
// =====================================================================
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const application = await Application.findById(req.params.id).populate('job').populate('candidate').populate('company');

  if (!application) throw ApiError.notFound('Application not found.');
  if (application.recruiter.toString() !== req.user._id.toString()) throw ApiError.forbidden('Not your application to manage.');

  const validTransitions = Object.values(APPLICATION_STATUS).filter((s) => s !== APPLICATION_STATUS.WITHDRAWN);
  if (!validTransitions.includes(status)) throw ApiError.badRequest('Invalid status.');

  application.status = status;
  application.timeline.push({ status, note, changedBy: req.user._id });
  await application.save();

  await logActivity({ action: ACTIVITY_ACTIONS.APPLICATION_STATUS_CHANGED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Application ${application._id} moved to ${status}` });

  if (status === APPLICATION_STATUS.SELECTED) {
    await sendEmail({ to: application.candidate.email, subject: 'Congratulations — you have been selected!', template: 'candidateSelected', data: { name: application.candidate.name, jobTitle: application.job.title, companyName: application.company.name } });
    await createNotification({ recipient: application.candidate._id, type: NOTIFICATION_TYPE.SELECTION, title: 'You have been selected!', message: `You were selected for ${application.job.title}`, link: `/candidate/applications/${application._id}` });
  }

  if (status === APPLICATION_STATUS.REJECTED) {
    await sendEmail({ to: application.candidate.email, subject: 'Application update', template: 'candidateRejected', data: { name: application.candidate.name, jobTitle: application.job.title, companyName: application.company.name } });
    await createNotification({ recipient: application.candidate._id, type: NOTIFICATION_TYPE.REJECTION, title: 'Application update', message: `Your application for ${application.job.title} was not selected this time.`, link: `/candidate/applications/${application._id}` });
  }

  if (status === APPLICATION_STATUS.SHORTLISTED) {
    await createNotification({ recipient: application.candidate._id, type: NOTIFICATION_TYPE.APPLICATION, title: 'You have been shortlisted!', message: `You were shortlisted for ${application.job.title}`, link: `/candidate/applications/${application._id}` });
  }

  return new ApiResponse(200, application, 'Application status updated.').send(res);
});

// =====================================================================
// RECRUITER — schedule interview
// =====================================================================
const scheduleInterview = asyncHandler(async (req, res) => {
  const { date, time, location, meetLink, message } = req.body;
  const application = await Application.findById(req.params.id).populate('job').populate('candidate').populate('company');

  if (!application) throw ApiError.notFound('Application not found.');
  if (application.recruiter.toString() !== req.user._id.toString()) throw ApiError.forbidden('Not your application to manage.');

  application.interview = { date, time, location, meetLink, message, scheduledBy: req.user._id, scheduledAt: new Date() };
  application.status = APPLICATION_STATUS.INTERVIEW_SCHEDULED;
  application.timeline.push({ status: APPLICATION_STATUS.INTERVIEW_SCHEDULED, note: message, changedBy: req.user._id });
  await application.save();

  await sendEmail({
    to: application.candidate.email,
    subject: `Interview scheduled: ${application.job.title}`,
    template: 'interviewScheduled',
    data: {
      name: application.candidate.name,
      jobTitle: application.job.title,
      companyName: application.company.name,
      date: new Date(date).toDateString(),
      time,
      location,
      meetLink,
      message,
    },
  });

  await createNotification({ recipient: application.candidate._id, type: NOTIFICATION_TYPE.INTERVIEW, title: 'Interview scheduled', message: `Interview scheduled for ${application.job.title}`, link: `/candidate/applications/${application._id}` });

  await logActivity({ action: ACTIVITY_ACTIONS.INTERVIEW_SCHEDULED, performedBy: req.user._id, performedByRole: req.user.role, req, description: `Interview scheduled for application ${application._id}` });

  return new ApiResponse(200, application, 'Interview scheduled and candidate notified.').send(res);
});

// =====================================================================
// RECRUITER — add private note on applicant
// =====================================================================
const addRecruiterNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const application = await Application.findById(req.params.id);
  if (!application) throw ApiError.notFound('Application not found.');
  if (application.recruiter.toString() !== req.user._id.toString()) throw ApiError.forbidden('Not your application.');

  application.recruiterNotes.push({ note, addedBy: req.user._id });
  await application.save();

  return new ApiResponse(200, application.recruiterNotes, 'Note added.').send(res);
});

module.exports = {
  applyToJob,
  withdrawApplication,
  getMyApplications,
  getApplicationById,
  getJobApplicants,
  updateApplicationStatus,
  scheduleInterview,
  addRecruiterNote,
};
