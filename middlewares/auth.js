const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Admin = require('../models/Admin');

exports.protect = asyncHandler(async (req, res, next) => {
  let token = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    res.status(401);
    throw new Error('Not authorized, token missing');
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  // token can represent either user or admin. We'll fetch both possibilities.
  const user = await User.findById(decoded.id).select('-passwordHash');
  if (user) {
    req.user = user;
    req.userType = 'student';
    return next();
  }
  const admin = await Admin.findById(decoded.id).select('-passwordHash');
  if (admin) {
    req.user = admin;
    req.userType = 'admin';
    return next();
  }
  res.status(401);
  throw new Error('Not authorized, invalid token');
});

// role-based guard
exports.authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }
  if (!roles.includes(req.user.role)) {
    res.status(403);
    throw new Error('Forbidden: insufficient role');
  }
  next();
};
