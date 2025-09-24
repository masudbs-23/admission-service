// Generate a 4-digit OTP
const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

// Set OTP expiration time (10 minutes from now)
const getOTPExpiration = () => {
  return new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
};

// Check if OTP is expired
const isOTPExpired = (otpExpires) => {
  return new Date() > new Date(otpExpires);
};

// Verify OTP
const verifyOTP = (providedOTP, storedOTP, otpExpires) => {
  if (!storedOTP || !otpExpires) {
    return false;
  }
  
  if (isOTPExpired(otpExpires)) {
    return false;
  }
  
  return providedOTP === storedOTP;
};

module.exports = {
  generateOTP,
  getOTPExpiration,
  isOTPExpired,
  verifyOTP
};
