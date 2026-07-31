const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { protect, restrictTo } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { ROLES } = require('../utils/constants');

// ---------------- Public ----------------
router.get('/', companyController.listCompanies);

// ---------------- Recruiter-only (must come before /:slug to avoid shadowing) ----------------
router.get('/me/profile', protect, restrictTo(ROLES.RECRUITER), companyController.getMyCompany);
router.put('/me/profile', protect, restrictTo(ROLES.RECRUITER), companyController.upsertCompany);
router.post('/me/submit', protect, restrictTo(ROLES.RECRUITER), companyController.submitForVerification);
router.post('/me/logo', protect, restrictTo(ROLES.RECRUITER), uploadImage.single('logo'), companyController.uploadLogo);
router.post('/me/cover', protect, restrictTo(ROLES.RECRUITER), uploadImage.single('cover'), companyController.uploadCoverImage);

// ---------------- Public (slug lookup — must come after /me routes) ----------------
router.get('/:slug', companyController.getCompanyBySlug);

module.exports = router;
