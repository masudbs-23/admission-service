const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  registerAdmin, 
  loginAdmin,
  verifyUserOTP,
  verifyAdminOTP,
  resendUserOTP,
  resendAdminOTP
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/verify-otp', verifyUserOTP);
router.post('/resend-otp', resendUserOTP);

router.post('/admin/register', registerAdmin);
router.post('/admin/login', loginAdmin);
router.post('/admin/verify-otp', verifyAdminOTP);
router.post('/admin/resend-otp', resendAdminOTP);

module.exports = router;