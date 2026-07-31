const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadImage, uploadResume } = require('../middleware/upload');

router.use(protect);

router.patch('/profile', userController.updateProfile);
router.post('/profile/photo', uploadImage.single('photo'), userController.uploadProfilePhoto);

router.post('/resumes', uploadResume.single('resume'), userController.uploadResume);
router.get('/resumes', userController.getResumeHistory);
router.delete('/resumes/:resumeId', userController.deleteResume);
router.patch('/resumes/:resumeId/default', userController.setDefaultResume);

router.post('/deactivate', userController.deactivateAccount);
router.post('/delete', userController.deleteAccount);

router.post('/saved-jobs/:jobId', userController.saveJob);
router.delete('/saved-jobs/:jobId', userController.removeSavedJob);
router.get('/saved-jobs', userController.getSavedJobs);
router.get('/recently-viewed', userController.getRecentlyViewedJobs);

router.get('/:id', userController.getUserById);

module.exports = router;
