const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Job Hunt API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/companies', require('./companyRoutes'));
router.use('/jobs', require('./jobRoutes'));
router.use('/applications', require('./applicationRoutes'));
router.use('/notifications', require('./notificationRoutes'));
router.use('/admin', require('./adminRoutes'));
router.use('/testimonials', require('./testimonialRoutes'));
router.use('/faqs', require('./faqRoutes'));
router.use('/announcements', require('./announcementRoutes'));
router.use('/contact', require('./contactRoutes'));
router.use('/analytics', require('./analyticsRoutes'));

module.exports = router;
