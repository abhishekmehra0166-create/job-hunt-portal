const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.use(protect);

// ---------------- Candidate ----------------
router.post('/jobs/:jobId/apply', restrictTo(ROLES.CANDIDATE), applicationController.applyToJob);
router.patch('/:id/withdraw', restrictTo(ROLES.CANDIDATE), applicationController.withdrawApplication);
router.get('/me', restrictTo(ROLES.CANDIDATE), applicationController.getMyApplications);

// ---------------- Recruiter ----------------
router.get('/jobs/:jobId/applicants', restrictTo(ROLES.RECRUITER), applicationController.getJobApplicants);
router.patch('/:id/status', restrictTo(ROLES.RECRUITER), applicationController.updateApplicationStatus);
router.post('/:id/interview', restrictTo(ROLES.RECRUITER), applicationController.scheduleInterview);
router.post('/:id/notes', restrictTo(ROLES.RECRUITER), applicationController.addRecruiterNote);

// ---------------- Shared (candidate owner or recruiter owner) ----------------
router.get('/:id', applicationController.getApplicationById);

module.exports = router;
