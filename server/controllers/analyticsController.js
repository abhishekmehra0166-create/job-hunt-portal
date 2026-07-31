const Job = require('../models/Job');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const { APPLICATION_STATUS, JOB_STATUS } = require('../utils/constants');

// =====================================================================
// RECRUITER — jobs posted, applications, interviews, selections, hiring ratio
// =====================================================================
const getRecruiterAnalytics = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id;

  const [jobsPosted, activeJobs, totalApplications, interviews, selections, rejections] = await Promise.all([
    Job.countDocuments({ recruiter: recruiterId }),
    Job.countDocuments({ recruiter: recruiterId, status: JOB_STATUS.ACTIVE }),
    Application.countDocuments({ recruiter: recruiterId }),
    Application.countDocuments({ recruiter: recruiterId, status: { $in: [APPLICATION_STATUS.INTERVIEW_SCHEDULED, APPLICATION_STATUS.INTERVIEW_COMPLETED] } }),
    Application.countDocuments({ recruiter: recruiterId, status: APPLICATION_STATUS.SELECTED }),
    Application.countDocuments({ recruiter: recruiterId, status: APPLICATION_STATUS.REJECTED }),
  ]);

  const hiringRatio = totalApplications > 0 ? Number(((selections / totalApplications) * 100).toFixed(1)) : 0;

  const applicationsByStatus = await Application.aggregate([
    { $match: { recruiter: recruiterId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  return new ApiResponse(200, {
    jobsPosted, activeJobs, totalApplications, interviews, selections, rejections, hiringRatio,
    applicationsByStatus,
  }, 'Recruiter analytics fetched.').send(res);
});

// =====================================================================
// CANDIDATE — applications, saved jobs, interviews, offers
// =====================================================================
const getCandidateAnalytics = asyncHandler(async (req, res) => {
  const candidateId = req.user._id;

  const [totalApplications, interviews, offers, shortlisted] = await Promise.all([
    Application.countDocuments({ candidate: candidateId }),
    Application.countDocuments({ candidate: candidateId, status: { $in: [APPLICATION_STATUS.INTERVIEW_SCHEDULED, APPLICATION_STATUS.INTERVIEW_COMPLETED] } }),
    Application.countDocuments({ candidate: candidateId, status: APPLICATION_STATUS.SELECTED }),
    Application.countDocuments({ candidate: candidateId, status: APPLICATION_STATUS.SHORTLISTED }),
  ]);

  return new ApiResponse(200, {
    totalApplications, interviews, offers, shortlisted,
    savedJobsCount: req.user.savedJobs?.length || 0,
  }, 'Candidate analytics fetched.').send(res);
});

module.exports = { getRecruiterAnalytics, getCandidateAnalytics };
