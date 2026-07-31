const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.post('/', contactController.submitMessage);
router.get('/', protect, restrictTo(ROLES.SUPER_ADMIN), contactController.listMessages);
router.patch('/:id/resolve', protect, restrictTo(ROLES.SUPER_ADMIN), contactController.markResolved);
router.delete('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), contactController.deleteMessage);

module.exports = router;
