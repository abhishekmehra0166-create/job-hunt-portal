const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { protect, restrictTo, requireApprovedRecruiter, optionalAuth } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

// ---------------- Public ----------------
router.get('/search', jobController.searchJobs);

// ---------------- Recruiter-only ----------------
router.post('/', protect, restrictTo(ROLES.RECRUITER), requireApprovedRecruiter, jobController.createJob);
router.get('/me/jobs', protect, restrictTo(ROLES.RECRUITER), jobController.getMyJobs);
router.put('/:id', protect, restrictTo(ROLES.RECRUITER), jobController.updateJob);
router.delete('/:id', protect, restrictTo(ROLES.RECRUITER), jobController.deleteJob);
router.patch('/:id/pause', protect, restrictTo(ROLES.RECRUITER), jobController.pauseJob);
router.patch('/:id/reopen', protect, restrictTo(ROLES.RECRUITER), jobController.reopenJob);
router.patch('/:id/close', protect, restrictTo(ROLES.RECRUITER), jobController.closeJob);
router.patch('/:id/archive', protect, restrictTo(ROLES.RECRUITER), jobController.archiveJob);
router.post('/:id/duplicate', protect, restrictTo(ROLES.RECRUITER), jobController.duplicateJob);

// ---------------- Public (with optional auth for personalization) ----------------
router.get('/:id', optionalAuth, jobController.getJobById);

module.exports = router;
