const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  role: { type: String, enum: ['superadmin','counselor','support','finance','recruiter'], default: 'superadmin' },
  name: String,
  email: { type: String, unique: true },
  phone: String,
  passwordHash: String,
  emailVerified: { type: Boolean, default: false },
  otp: { type: String },
  otpExpires: { type: Date },
  permissions: [String]
}, { timestamps: true });

module.exports = mongoose.model('Admin', AdminSchema);
