// Calculate profile completion percentage for a user
const calculateProfileCompletion = (user) => {
  const fields = {
    // Basic Information (40% weight)
    basic: {
      name: user.name ? 1 : 0,
      email: user.email ? 1 : 0,
      phone: user.phone ? 1 : 0,
      dob: user.dob ? 1 : 0,
      nationality: user.nationality ? 1 : 0,
      weight: 40
    },
    
    // Address Information (20% weight)
    address: {
      country: user.address?.country ? 1 : 0,
      city: user.address?.city ? 1 : 0,
      street: user.address?.street ? 1 : 0,
      zip: user.address?.zip ? 1 : 0,
      weight: 20
    },
    
    // Academic Background (25% weight)
    academic: {
      hasAcademic: user.academicBackground && user.academicBackground.length > 0 ? 1 : 0,
      weight: 25
    },
    
    // Work Experience (10% weight)
    work: {
      hasWork: user.workExperience && user.workExperience.length > 0 ? 1 : 0,
      weight: 10
    },
    
    // Documents (5% weight)
    documents: {
      hasDocuments: user.uploadedDocuments && user.uploadedDocuments.length > 0 ? 1 : 0,
      weight: 5
    }
  };

  let totalScore = 0;
  let totalWeight = 0;

  // Calculate basic information score
  const basicFields = Object.keys(fields.basic).filter(key => key !== 'weight');
  const basicScore = basicFields.reduce((sum, field) => sum + fields.basic[field], 0);
  const basicPercentage = (basicScore / basicFields.length) * 100;
  totalScore += (basicPercentage * fields.basic.weight) / 100;
  totalWeight += fields.basic.weight;

  // Calculate address score
  const addressFields = Object.keys(fields.address).filter(key => key !== 'weight');
  const addressScore = addressFields.reduce((sum, field) => sum + fields.address[field], 0);
  const addressPercentage = (addressScore / addressFields.length) * 100;
  totalScore += (addressPercentage * fields.address.weight) / 100;
  totalWeight += fields.address.weight;

  // Calculate academic score
  const academicPercentage = fields.academic.hasAcademic * 100;
  totalScore += (academicPercentage * fields.academic.weight) / 100;
  totalWeight += fields.academic.weight;

  // Calculate work experience score
  const workPercentage = fields.work.hasWork * 100;
  totalScore += (workPercentage * fields.work.weight) / 100;
  totalWeight += fields.work.weight;

  // Calculate documents score
  const documentsPercentage = fields.documents.hasDocuments * 100;
  totalScore += (documentsPercentage * fields.documents.weight) / 100;
  totalWeight += fields.documents.weight;

  const completionPercentage = Math.round(totalScore);
  
  // Determine completion level
  let completionLevel = 'incomplete';
  if (completionPercentage >= 100) {
    completionLevel = 'complete';
  } else if (completionPercentage >= 75) {
    completionLevel = 'almost_complete';
  } else if (completionPercentage >= 50) {
    completionLevel = 'half_complete';
  } else if (completionPercentage >= 25) {
    completionLevel = 'partially_complete';
  }

  // Get missing fields for guidance
  const missingFields = [];
  
  if (!user.name) missingFields.push('name');
  if (!user.phone) missingFields.push('phone');
  if (!user.dob) missingFields.push('date of birth');
  if (!user.nationality) missingFields.push('nationality');
  
  if (!user.address?.country) missingFields.push('country');
  if (!user.address?.city) missingFields.push('city');
  if (!user.address?.street) missingFields.push('street address');
  if (!user.address?.zip) missingFields.push('zip code');
  
  if (!user.academicBackground || user.academicBackground.length === 0) {
    missingFields.push('academic background');
  }
  
  if (!user.workExperience || user.workExperience.length === 0) {
    missingFields.push('work experience');
  }
  
  if (!user.uploadedDocuments || user.uploadedDocuments.length === 0) {
    missingFields.push('documents');
  }

  return {
    percentage: completionPercentage,
    level: completionLevel,
    missingFields,
    breakdown: {
      basic: Math.round(basicPercentage),
      address: Math.round(addressPercentage),
      academic: Math.round(academicPercentage),
      work: Math.round(workPercentage),
      documents: Math.round(documentsPercentage)
    }
  };
};

module.exports = {
  calculateProfileCompletion
};
