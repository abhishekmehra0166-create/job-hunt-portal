const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.get('/', faqController.listPublished);
router.get('/all', protect, restrictTo(ROLES.SUPER_ADMIN), faqController.listAll);
router.post('/', protect, restrictTo(ROLES.SUPER_ADMIN), faqController.createFaq);
router.put('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), faqController.updateFaq);
router.delete('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), faqController.deleteFaq);

module.exports = router;
