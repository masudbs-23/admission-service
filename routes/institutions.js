const express = require('express');
const router = express.Router();
const {
  getAllInstitutions,
  getInstitution,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  searchInstitutions
} = require('../controllers/institutionController');
const { protect, authorizeRoles } = require('../middlewares/auth');
const upload = require('../middlewares/multer');

// Public routes
router.get('/', getAllInstitutions);
router.get('/search', searchInstitutions);
router.get('/:id', getInstitution);

// Protected routes (Admin/Super Admin only)
router.post('/', protect, authorizeRoles('superadmin', 'admin'), upload.single('image'), createInstitution);
router.put('/:id', protect, authorizeRoles('superadmin', 'admin'), upload.single('image'), updateInstitution);
router.delete('/:id', protect, authorizeRoles('superadmin', 'admin'), deleteInstitution);

module.exports = router;
