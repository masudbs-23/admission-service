const asyncHandler = require('express-async-handler');
const uploadBuffer = require('../utils/uploadToCloudinary');
const User = require('../models/User');
const { calculateProfileCompletion } = require('../utils/profileCompletion');

exports.getMe = asyncHandler(async (req, res) => {
  const user = req.user.toObject();
  const profileCompletion = calculateProfileCompletion(user);
  
  res.json({
    ...user,
    profileCompletion
  });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const updates = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
  const userObj = user.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    ...userObj,
    profileCompletion
  });
});

exports.uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('File missing');
  }
  const result = await uploadBuffer(req.file.buffer, 'user-docs');
  const doc = { type: req.body.type || 'other', fileUrl: result.secure_url, verified: false };
  const user = await User.findByIdAndUpdate(req.user._id, { $push: { uploadedDocuments: doc } }, { new: true });
  const userObj = user.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    ...userObj,
    profileCompletion
  });
});



exports.addToWishlist = asyncHandler(async (req, res) => {
  const { id, programId } = req.params;
  if (req.user._id.toString() !== id && req.userType !== 'admin') {
    res.status(403);
    throw new Error('Forbidden');
  }
  const user = await User.findByIdAndUpdate(id, { $addToSet: { wishlist: programId } }, { new: true });
  res.json(user);
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const { id, programId } = req.params;
  if (req.user._id.toString() !== id && req.userType !== 'admin') {
    res.status(403);
    throw new Error('Forbidden');
  }
  const user = await User.findByIdAndUpdate(id, { $pull: { wishlist: programId } }, { new: true });
  res.json(user);
});

exports.getProfileCompletion = asyncHandler(async (req, res) => {
  const user = req.user.toObject();
  const profileCompletion = calculateProfileCompletion(user);
  
  res.json({
    profileCompletion,
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
});

// Update basic profile information (including profile image)
exports.updateBasicInfo = asyncHandler(async (req, res) => {
  const { name, email, phone, dob, nationality, address } = req.body;
  const imageFile = req.file;
  
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Update basic information fields
  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (email !== undefined) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone;
  if (dob !== undefined) updateData.dob = dob;
  if (nationality !== undefined) updateData.nationality = nationality;
  if (address !== undefined) updateData.address = address;
  
  // Handle profile image upload if provided
  if (imageFile) {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(imageFile.mimetype)) {
      res.status(400);
      throw new Error('Only JPEG, PNG, and GIF images are allowed');
    }
    
    try {
      // Upload new image to Cloudinary
      const result = await uploadBuffer(imageFile.buffer, 'profile-images');
      
      // Delete old profile image from Cloudinary if exists
      if (user.profileImage && user.profileImage.publicId) {
        try {
          const cloudinary = require('cloudinary').v2;
          await cloudinary.uploader.destroy(user.profileImage.publicId);
        } catch (error) {
          console.error('Error deleting old profile image:', error);
          // Continue even if deletion fails
        }
      }
      
      // Update profile image
      updateData.profileImage = {
        url: result.secure_url,
        publicId: result.public_id,
        uploadedAt: new Date()
      };
      
    } catch (error) {
      console.error('Error uploading profile image:', error);
      res.status(500);
      throw new Error('Failed to upload profile image');
    }
  }
  
  // Update user with all data
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id, 
    updateData, 
    { new: true, runValidators: true }
  ).select('-passwordHash');
  
  const userObj = updatedUser.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    message: 'Basic information updated successfully',
    user: userObj,
    profileCompletion
  });
});

// Update academic background (documents are handled separately via /users/me/documents)
exports.updateAcademicBackground = asyncHandler(async (req, res) => {
  const { academicBackground } = req.body;
  
  if (!academicBackground || !Array.isArray(academicBackground)) {
    res.status(400);
    throw new Error('Academic background must be an array');
  }
  
  // Validate academic background structure (without documents)
  for (const academic of academicBackground) {
    if (!academic.level || !academic.institution) {
      res.status(400);
      throw new Error('Each academic record must have level and institution');
    }
  }
  
  const user = await User.findByIdAndUpdate(
    req.user._id, 
    { academicBackground }, 
    { new: true, runValidators: true }
  ).select('-passwordHash');
  
  const userObj = user.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    message: 'Academic background updated successfully',
    user: userObj,
    profileCompletion
  });
});

// Update work experience
exports.updateWorkExperience = asyncHandler(async (req, res) => {
  const { workExperience } = req.body;
  
  if (!workExperience || !Array.isArray(workExperience)) {
    res.status(400);
    throw new Error('Work experience must be an array');
  }
  
  const user = await User.findByIdAndUpdate(
    req.user._id, 
    { workExperience }, 
    { new: true, runValidators: true }
  ).select('-passwordHash');
  
  const userObj = user.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    message: 'Work experience updated successfully',
    user: userObj,
    profileCompletion
  });
});

// Update uploaded documents (handle file uploads from device)
exports.updateUploadedDocuments = asyncHandler(async (req, res) => {
  const { documentType } = req.body;
  const files = req.files;
  
  if (!files || files.length === 0) {
    res.status(400);
    throw new Error('No files uploaded');
  }
  
  if (!documentType) {
    res.status(400);
    throw new Error('Document type is required');
  }
  
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Upload files to Cloudinary and create document objects
  const uploadedDocuments = [];
  
  for (const file of files) {
    try {
      const result = await uploadBuffer(file.buffer, 'user-documents');
      const document = {
        type: documentType,
        fileUrl: result.secure_url,
        verified: false,
        originalName: file.originalname,
        uploadedAt: new Date()
      };
      uploadedDocuments.push(document);
    } catch (error) {
      console.error('Error uploading file:', error);
      res.status(500);
      throw new Error(`Failed to upload file: ${file.originalname}`);
    }
  }
  
  // Add new documents to existing ones
  user.uploadedDocuments = user.uploadedDocuments || [];
  user.uploadedDocuments.push(...uploadedDocuments);
  
  await user.save();
  
  const userObj = user.toObject();
  const profileCompletion = calculateProfileCompletion(userObj);
  
  res.json({
    message: `${uploadedDocuments.length} document(s) uploaded successfully`,
    uploadedDocuments,
    user: userObj,
    profileCompletion
  });
});

// Get applications for a specific user
exports.getApplicationsForUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Check if user is accessing their own data or is an admin
  if (req.user._id.toString() !== id && req.userType !== 'admin') {
    res.status(403);
    throw new Error('Forbidden: You can only access your own applications');
  }
  
  const user = await User.findById(id).select('-passwordHash');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // For now, return empty applications array since we don't have an Application model yet
  // This can be expanded when the application system is implemented
  res.json({
    applications: user.applications || [],
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
});

