const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.get('/recruiter', protect, restrictTo(ROLES.RECRUITER), analyticsController.getRecruiterAnalytics);
router.get('/candidate', protect, restrictTo(ROLES.CANDIDATE), analyticsController.getCandidateAnalytics);

module.exports = router;
