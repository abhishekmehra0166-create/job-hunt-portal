const express = require('express');
const router = express.Router();
const testimonialController = require('../controllers/testimonialController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.get('/', testimonialController.listPublished);
router.get('/all', protect, restrictTo(ROLES.SUPER_ADMIN), testimonialController.listAll);
router.post('/', protect, restrictTo(ROLES.SUPER_ADMIN), testimonialController.createTestimonial);
router.put('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), testimonialController.updateTestimonial);
router.delete('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), testimonialController.deleteTestimonial);

module.exports = router;
