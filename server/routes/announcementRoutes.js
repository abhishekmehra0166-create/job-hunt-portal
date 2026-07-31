const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { protect, restrictTo } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.get('/me', protect, announcementController.getActiveForMe);
router.get('/all', protect, restrictTo(ROLES.SUPER_ADMIN), announcementController.listAll);
router.post('/', protect, restrictTo(ROLES.SUPER_ADMIN), announcementController.createAnnouncement);
router.put('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), announcementController.updateAnnouncement);
router.delete('/:id', protect, restrictTo(ROLES.SUPER_ADMIN), announcementController.deleteAnnouncement);

module.exports = router;
