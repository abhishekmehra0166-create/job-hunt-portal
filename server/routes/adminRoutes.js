const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.use(protect, restrictTo(ROLES.SUPER_ADMIN));

// ---------------- Dashboard ----------------
router.get('/analytics', adminController.getDashboardAnalytics);
router.get('/activity-logs', adminController.getActivityLogs);

// ---------------- Recruiter approval ----------------
router.get('/recruiters/pending', adminController.getPendingRecruiters);
router.patch('/recruiters/:id/approve', adminController.approveRecruiter);
router.patch('/recruiters/:id/reject', adminController.rejectRecruiter);

// ---------------- Company verification ----------------
router.get('/companies/pending', adminController.getPendingCompanies);
router.patch('/companies/:id/verify', adminController.verifyCompany);
router.patch('/companies/:id/reject', adminController.rejectCompany);
router.delete('/companies/:id', adminController.deleteCompany);

// ---------------- User management ----------------
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/block', adminController.blockUser);
router.patch('/users/:id/unblock', adminController.unblockUser);
router.delete('/users/:id', adminController.deleteUserByAdmin);

// ---------------- Job management ----------------
router.get('/jobs', adminController.getAllJobsAdmin);
router.delete('/jobs/:id', adminController.deleteJobAdmin);
router.patch('/jobs/:id/close', adminController.closeJobAdmin);

// ---------------- Applications (read-only oversight) ----------------
router.get('/applications', adminController.getAllApplicationsAdmin);

// ---------------- Settings ----------------
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);
router.put('/settings/featured-companies', adminController.setFeaturedCompanies);

module.exports = router;
