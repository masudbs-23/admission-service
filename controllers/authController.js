const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { sendMail } = require('../utils/mailer');
const { generateOTP, getOTPExpiration, verifyOTP } = require('../utils/otp');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

exports.registerUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Provide email and password');
  }
  
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('User already exists');
  }
  
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const otp = generateOTP();
  const otpExpires = getOTPExpiration();
  
  const user = await User.create({ 
    name: email.split('@')[0], // Use email prefix as default name
    email, 
    passwordHash,
    otp,
    otpExpires
  });
  
  // Send OTP email
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Email Verification</h2>
      <p>Your verification code is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #22C55E;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this verification, please ignore this email.</p>
    </div>
  `;
  
  await sendMail({ 
    to: email, 
    subject: 'Email Verification - Study Abroad Platform', 
    html: htmlContent,
    text: `Your verification code is: ${otp}. This code will expire in 10 minutes.`
  });
  
  res.status(201).json({ 
    message: 'Registration successful. Please check your email for verification code.',
    userId: user._id 
  });
});

exports.loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  
  if (!user.emailVerified) {
    res.status(401);
    throw new Error('Email not verified. Please verify your email before logging in.');
  }
  
  res.json({ token: generateToken(user._id), user });
});

// admin register/login
exports.registerAdmin = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Provide email and password');
  }
  
  const exists = await Admin.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Admin already exists');
  }
  
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const otp = generateOTP();
  const otpExpires = getOTPExpiration();
  
  const admin = await Admin.create({ 
    name: email.split('@')[0], // Use email prefix as default name
    email, 
    passwordHash, 
    role: role || 'superadmin', 
    permissions: [],
    otp,
    otpExpires
  });
  
  // Send OTP email
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Admin Email Verification</h2>
      <p>Your verification code is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #22C55E;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this verification, please ignore this email.</p>
    </div>
  `;
  
  await sendMail({ 
    to: email, 
    subject: 'Admin Email Verification - Study Abroad Platform', 
    html: htmlContent,
    text: `Your verification code is: ${otp}. This code will expire in 10 minutes.`
  });
  
  res.status(201).json({ 
    message: 'Admin registration successful. Please check your email for verification code.',
    adminId: admin._id 
  });
});

exports.loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email });
  if (!admin) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  
  const match = await bcrypt.compare(password, admin.passwordHash);
  if (!match) {
    res.status(401);
    throw new Error('Invalid credentials');
  }
  
  if (!admin.emailVerified) {
    res.status(401);
    throw new Error('Email not verified. Please verify your email before logging in.');
  }
  
  res.json({ token: generateToken(admin._id), admin });
});

// Verify OTP for user
exports.verifyUserOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  
  if (!email || !otp) {
    res.status(400);
    throw new Error('Provide email and OTP');
  }
  
  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  if (user.emailVerified) {
    res.status(400);
    throw new Error('Email already verified');
  }
  
  const isValidOTP = verifyOTP(otp, user.otp, user.otpExpires);
  if (!isValidOTP) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }
  
  // Update user as verified and clear OTP
  user.emailVerified = true;
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();
  
  res.json({ 
    message: 'Email verified successfully',
    token: generateToken(user._id),
    user 
  });
});

// Verify OTP for admin
exports.verifyAdminOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  
  if (!email || !otp) {
    res.status(400);
    throw new Error('Provide email and OTP');
  }
  
  const admin = await Admin.findOne({ email });
  if (!admin) {
    res.status(404);
    throw new Error('Admin not found');
  }
  
  if (admin.emailVerified) {
    res.status(400);
    throw new Error('Email already verified');
  }
  
  const isValidOTP = verifyOTP(otp, admin.otp, admin.otpExpires);
  if (!isValidOTP) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }
  
  // Update admin as verified and clear OTP
  admin.emailVerified = true;
  admin.otp = undefined;
  admin.otpExpires = undefined;
  await admin.save();
  
  res.json({ 
    message: 'Email verified successfully',
    token: generateToken(admin._id),
    admin 
  });
});

// Resend OTP for user
exports.resendUserOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    res.status(400);
    throw new Error('Provide email');
  }
  
  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  if (user.emailVerified) {
    res.status(400);
    throw new Error('Email already verified');
  }
  
  const otp = generateOTP();
  const otpExpires = getOTPExpiration();
  
  user.otp = otp;
  user.otpExpires = otpExpires;
  await user.save();
  
  // Send OTP email
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Email Verification</h2>
      <p>Your new verification code is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #22C55E;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this verification, please ignore this email.</p>
    </div>
  `;
  
  await sendMail({ 
    to: email, 
    subject: 'Email Verification - Study Abroad Platform', 
    html: htmlContent,
    text: `Your verification code is: ${otp}. This code will expire in 10 minutes.`
  });
  
  res.json({ message: 'OTP sent successfully' });
});

// Resend OTP for admin
exports.resendAdminOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    res.status(400);
    throw new Error('Provide email');
  }
  
  const admin = await Admin.findOne({ email });
  if (!admin) {
    res.status(404);
    throw new Error('Admin not found');
  }
  
  if (admin.emailVerified) {
    res.status(400);
    throw new Error('Email already verified');
  }
  
  const otp = generateOTP();
  const otpExpires = getOTPExpiration();
  
  admin.otp = otp;
  admin.otpExpires = otpExpires;
  await admin.save();
  
  // Send OTP email
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Admin Email Verification</h2>
      <p>Your new verification code is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #22C55E;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this verification, please ignore this email.</p>
    </div>
  `;
  
  await sendMail({ 
    to: email, 
    subject: 'Admin Email Verification - Study Abroad Platform', 
    html: htmlContent,
    text: `Your verification code is: ${otp}. This code will expire in 10 minutes.`
  });
  
  res.json({ message: 'OTP sent successfully' });
});
