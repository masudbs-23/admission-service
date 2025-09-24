const Institution = require('../models/Institution');
const asyncHandler = require('express-async-handler');
const uploadBuffer = require('../utils/uploadToCloudinary');

// @desc    Get all institutions (public)
// @route   GET /api/institutions
// @access  Public
const getAllInstitutions = asyncHandler(async (req, res) => {
  const institutions = await Institution.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: institutions.length,
    data: institutions
  });
});

// @desc    Get single institution (public)
// @route   GET /api/institutions/:id
// @access  Public
const getInstitution = asyncHandler(async (req, res) => {
  const institution = await Institution.findById(req.params.id);
  
  if (!institution) {
    res.status(404);
    throw new Error('Institution not found');
  }
  
  res.status(200).json({
    success: true,
    data: institution
  });
});

// @desc    Create new institution
// @route   POST /api/institutions
// @access  Private (Admin/Super Admin only)
const createInstitution = asyncHandler(async (req, res) => {
  const {
    name,
    location,
    establishedYear,
    website,
    programs,
    requirements,
    scholarships,
    facilities
  } = req.body;

  // Check if institution with same name already exists
  const existingInstitution = await Institution.findOne({ name });
  if (existingInstitution) {
    res.status(400);
    throw new Error('Institution with this name already exists');
  }

  let imageUrl = '';
  
  // Handle image upload if provided
  if (req.file) {
    try {
      const result = await uploadBuffer(req.file.buffer, 'institution-images');
      imageUrl = result.secure_url;
    } catch (error) {
      res.status(500);
      throw new Error('Image upload failed');
    }
  }

  const institution = await Institution.create({
    name,
    location,
    establishedYear,
    website,
    image: imageUrl,
    programs: programs ? JSON.parse(programs) : [],
    requirements: requirements ? JSON.parse(requirements) : [],
    scholarships: scholarships ? JSON.parse(scholarships) : [],
    facilities: facilities ? JSON.parse(facilities) : []
  });

  res.status(201).json({
    success: true,
    data: institution
  });
});

// @desc    Update institution
// @route   PUT /api/institutions/:id
// @access  Private (Admin/Super Admin only)
const updateInstitution = asyncHandler(async (req, res) => {
  let institution = await Institution.findById(req.params.id);

  if (!institution) {
    res.status(404);
    throw new Error('Institution not found');
  }

  // Check if name is being updated and if it conflicts with existing institution
  if (req.body.name && req.body.name !== institution.name) {
    const existingInstitution = await Institution.findOne({ 
      name: req.body.name,
      _id: { $ne: req.params.id }
    });
    if (existingInstitution) {
      res.status(400);
      throw new Error('Institution with this name already exists');
    }
  }

  // Handle image upload if provided
  if (req.file) {
    try {
      const result = await uploadBuffer(req.file.buffer, 'institution-images');
      req.body.image = result.secure_url;
    } catch (error) {
      res.status(500);
      throw new Error('Image upload failed');
    }
  }

  // Parse JSON fields if they exist
  const updateData = { ...req.body };
  if (updateData.programs) {
    updateData.programs = JSON.parse(updateData.programs);
  }
  if (updateData.requirements) {
    updateData.requirements = JSON.parse(updateData.requirements);
  }
  if (updateData.scholarships) {
    updateData.scholarships = JSON.parse(updateData.scholarships);
  }
  if (updateData.facilities) {
    updateData.facilities = JSON.parse(updateData.facilities);
  }

  institution = await Institution.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    data: institution
  });
});

// @desc    Delete institution
// @route   DELETE /api/institutions/:id
// @access  Private (Admin/Super Admin only)
const deleteInstitution = asyncHandler(async (req, res) => {
  const institution = await Institution.findById(req.params.id);

  if (!institution) {
    res.status(404);
    throw new Error('Institution not found');
  }

  await Institution.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Institution deleted successfully'
  });
});

// @desc    Search institutions
// @route   GET /api/institutions/search?q=query
// @access  Public
const searchInstitutions = asyncHandler(async (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    res.status(400);
    throw new Error('Search query is required');
  }

  const institutions = await Institution.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { location: { $regex: q, $options: 'i' } },
      { 'programs.name': { $regex: q, $options: 'i' } },
      { 'programs.degree': { $regex: q, $options: 'i' } }
    ]
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: institutions.length,
    data: institutions
  });
});

module.exports = {
  getAllInstitutions,
  getInstitution,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  searchInstitutions
};
