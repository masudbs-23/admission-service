const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middlewares/auth');
const upload = require('../middlewares/multer');
const userController = require('../controllers/userController');

router.get('/me', protect, userController.getMe);
router.put('/me', protect, userController.updateMe);
router.get('/me/profile-completion', protect, userController.getProfileCompletion);
router.put('/me/basic-info', protect, upload.single('profileImage'), userController.updateBasicInfo);
router.put('/me/academic-background', protect, userController.updateAcademicBackground);
router.put('/me/work-experience', protect, userController.updateWorkExperience);
router.put('/me/documents', protect, upload.array('files', 10), userController.updateUploadedDocuments);

router.post('/me/upload', protect, upload.single('file'), userController.uploadDocument);
router.get('/:id/applications', protect, userController.getApplicationsForUser);
router.post('/:id/wishlist/:programId', protect, userController.addToWishlist);
router.delete('/:id/wishlist/:programId', protect, userController.removeFromWishlist);

module.exports = router;