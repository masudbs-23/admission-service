const mongoose = require('mongoose');

const AcademicSchema = new mongoose.Schema({
  level: String,
  institution: String,
  gpa: String,
  year: Number
});

const UploadedDoc = new mongoose.Schema({
  type: String,
  fileUrl: String,
  verified: { type: Boolean, default: false },
  originalName: String,
  uploadedAt: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
  role: { type: String, default: 'student' },
  name: { type: String },
  email: { type: String, required: true, unique: true },
  phone: String,
  passwordHash: { type: String, required: true },
  emailVerified: { type: Boolean, default: false },
  otp: { type: String },
  otpExpires: { type: Date },
  profileImage: {
    url: String,
    publicId: String,
    uploadedAt: { type: Date, default: Date.now }
  },
  dob: Date,
  nationality: String,
  address: {
    country: String,
    city: String,
    street: String,
    zip: String
  },
  academicBackground: [AcademicSchema],
  workExperience: [{ company: String, designation: String, years: Number }],
  uploadedDocuments: [UploadedDoc],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Program' }],
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
