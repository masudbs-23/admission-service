const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middlewares/auth');
const adminController = require('../controllers/adminController');

router.use(protect);
router.use(authorizeRoles('superadmin','admin'));

router.get('/dashboard', adminController.dashboardStats);
router.get('/students', adminController.listStudents);
router.get('/student/:id', adminController.getStudent);
router.put('/student/:id/verify-document', adminController.verifyStudentDocument); // verify doc
router.post('/create-counselor', adminController.createCounselor);

module.exports = router;
