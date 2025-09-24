const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');

exports.dashboardStats = asyncHandler(async (req, res) => {
  const totalStudents = await User.countDocuments();
  const totalAdmins = await Admin.countDocuments();
  const verifiedDocuments = await User.aggregate([
    { $unwind: '$uploadedDocuments' },
    { $match: { 'uploadedDocuments.verified': true } },
    { $count: 'verifiedCount' }
  ]);
  
  const stats = {
    totalStudents,
    totalAdmins,
    verifiedDocuments: verifiedDocuments[0]?.verifiedCount || 0,
    pendingDocuments: await User.aggregate([
      { $unwind: '$uploadedDocuments' },
      { $match: { 'uploadedDocuments.verified': false } },
      { $count: 'pendingCount' }
    ]).then(result => result[0]?.pendingCount || 0)
  };
  
  res.json(stats);
});

exports.listStudents = asyncHandler(async (req, res) => {
  const students = await User.find().select('-passwordHash').limit(100);
  res.json(students);
});

exports.getStudent = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id).select('-passwordHash');
  if (!student) { res.status(404); throw new Error('Not found'); }
  res.json(student);
});

exports.verifyStudentDocument = asyncHandler(async (req, res) => {
  const { studentId, docIndex } = req.body;
  const student = await User.findById(studentId);
  if (!student) { res.status(404); throw new Error('Student not found'); }
  if (!student.uploadedDocuments[docIndex]) {
    res.status(400); throw new Error('Document not found');
  }
  student.uploadedDocuments[docIndex].verified = true;
  await student.save();
  res.json(student);
});

exports.createCounselor = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400); throw new Error('Missing fields');
  }
  const exists = await Admin.findOne({ email });
  if (exists) { res.status(400); throw new Error('Email exists'); }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const counselor = await Admin.create({ name, email, passwordHash, role: 'counselor', permissions: ['manage_applications'] });
  res.status(201).json(counselor);
});
