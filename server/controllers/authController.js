const crypto = require('crypto');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const sendEmail = require('../utils/emailService');
const logActivity = require('../utils/logActivity');
const createNotification = require('../utils/createNotification');
const { signAccessToken, signRefreshToken, sendAuthCookies, clearAuthCookies } = require('../utils/tokenUtils');
const jwt = require('jsonwebtoken');
const { ROLES, RECRUITER_STATUS, ACTIVITY_ACTIONS, NOTIFICATION_TYPE } = require('../utils/constants');

const buildAuthResponse = (user, accessToken) => ({
  user: user.toSafeObject(),
  accessToken,
});

// =====================================================================
// REGISTER — Candidate
// =====================================================================
const registerCandidate = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const user = new User({ name, email, password, phone, role: ROLES.CANDIDATE });
  const otp = user.generateOTP();
  await user.save();

  await sendEmail({ to: user.email, subject: 'Verify your Job Hunt account', template: 'otp', data: { name: user.name, otp } });
  await logActivity({ action: ACTIVITY_ACTIONS.USER_REGISTER, performedBy: user._id, performedByRole: user.role, req, description: `Candidate registered: ${user.email}` });

  return new ApiResponse(201, { email: user.email }, 'Registration successful. Please check your email for the OTP.').send(res);
});

// =====================================================================
// REGISTER — Recruiter (goes to pending approval after OTP verification)
// =====================================================================
const registerRecruiter = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const user = new User({
    name,
    email,
    password,
    phone,
    role: ROLES.RECRUITER,
    recruiterStatus: RECRUITER_STATUS.PENDING,
  });
  const otp = user.generateOTP();
  await user.save();

  await sendEmail({ to: user.email, subject: 'Verify your Job Hunt recruiter account', template: 'otp', data: { name: user.name, otp } });
  await logActivity({ action: ACTIVITY_ACTIONS.USER_REGISTER, performedBy: user._id, performedByRole: user.role, req, description: `Recruiter registered: ${user.email}` });

  return new ApiResponse(201, { email: user.email }, 'Registration successful. Please verify your email, then wait for admin approval.').send(res);
});

// =====================================================================
// VERIFY OTP
// =====================================================================
const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email }).select('+otp +otpExpires');
  if (!user) throw ApiError.notFound('No account found with this email.');
  if (user.isEmailVerified) throw ApiError.badRequest('Email is already verified.');

  if (!user.verifyOTP(otp)) {
    throw ApiError.badRequest('Invalid or expired OTP.');
  }

  user.isEmailVerified = true;
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save({ validateBeforeSave: false });

  await sendEmail({ to: user.email, subject: 'Welcome to Job Hunt', template: 'welcome', data: { name: user.name } });

  const message =
    user.role === ROLES.RECRUITER
      ? 'Email verified. Your account is now pending admin approval.'
      : 'Email verified successfully. You can now log in.';

  return new ApiResponse(200, { email: user.email, role: user.role }, message).send(res);
});

// =====================================================================
// RESEND OTP
// =====================================================================
const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw ApiError.notFound('No account found with this email.');
  if (user.isEmailVerified) throw ApiError.badRequest('Email is already verified.');

  const otp = user.generateOTP();
  await user.save({ validateBeforeSave: false });

  await sendEmail({ to: user.email, subject: 'Your new Job Hunt OTP', template: 'otp', data: { name: user.name, otp } });

  return new ApiResponse(200, null, 'A new OTP has been sent to your email.').send(res);
});

// =====================================================================
// LOGIN — Candidate / Recruiter (shared endpoint, role determined by user)
// =====================================================================
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, role: { $ne: ROLES.SUPER_ADMIN } }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  if (!user.isEmailVerified) {
    throw ApiError.forbidden('Please verify your email before logging in.');
  }

  if (user.isBlocked) {
    throw ApiError.forbidden('Your account has been blocked. Please contact support.');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your account is deactivated. Please reactivate to continue.');
  }

  if (user.role === ROLES.RECRUITER) {
    if (user.recruiterStatus === RECRUITER_STATUS.PENDING) {
      throw ApiError.forbidden('Your recruiter account is pending admin approval.');
    }
    if (user.recruiterStatus === RECRUITER_STATUS.REJECTED) {
      throw ApiError.forbidden('Your recruiter application was rejected. Contact support for details.');
    }
  }

  const accessToken = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);
  sendAuthCookies(res, accessToken, refreshToken);

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({
    action: user.role === ROLES.RECRUITER ? ACTIVITY_ACTIONS.RECRUITER_LOGIN : ACTIVITY_ACTIONS.USER_LOGIN,
    performedBy: user._id,
    performedByRole: user.role,
    req,
    description: `${user.role} logged in: ${user.email}`,
  });

  return new ApiResponse(200, buildAuthResponse(user, accessToken), 'Logged in successfully.').send(res);
});

// =====================================================================
// LOGIN — Super Admin (separate, stricter endpoint)
// =====================================================================
const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, role: ROLES.SUPER_ADMIN }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid admin credentials.');
  }

  if (user.isBlocked) throw ApiError.forbidden('This admin account has been blocked.');

  const accessToken = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);
  sendAuthCookies(res, accessToken, refreshToken);

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({ action: ACTIVITY_ACTIONS.ADMIN_LOGIN, performedBy: user._id, performedByRole: user.role, req, description: `Admin logged in: ${user.email}` });

  return new ApiResponse(200, buildAuthResponse(user, accessToken), 'Admin logged in successfully.').send(res);
});

// =====================================================================
// REFRESH TOKEN
// =====================================================================
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw ApiError.unauthorized('No refresh token provided.');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token. Please log in again.');
  }

  const user = await User.findById(decoded.id);
  if (!user || user.isBlocked || !user.isActive) {
    throw ApiError.unauthorized('Unable to refresh session. Please log in again.');
  }

  const accessToken = signAccessToken(user._id, user.role);
  const newRefreshToken = signRefreshToken(user._id);
  sendAuthCookies(res, accessToken, newRefreshToken);

  return new ApiResponse(200, { accessToken }, 'Token refreshed.').send(res);
});

// =====================================================================
// LOGOUT
// =====================================================================
const logout = asyncHandler(async (req, res) => {
  clearAuthCookies(res);
  return new ApiResponse(200, null, 'Logged out successfully.').send(res);
});

// =====================================================================
// GET CURRENT USER
// =====================================================================
const getMe = asyncHandler(async (req, res) => {
  return new ApiResponse(200, req.user.toSafeObject(), 'Current user fetched.').send(res);
});

// =====================================================================
// FORGOT PASSWORD
// =====================================================================
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  // Respond identically whether or not the account exists, to avoid leaking which emails are registered
  if (!user) {
    return new ApiResponse(200, null, 'If an account exists for this email, a reset link has been sent.').send(res);
  }

  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendEmail({ to: user.email, subject: 'Reset your Job Hunt password', template: 'forgotPassword', data: { name: user.name, resetUrl } });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('Failed to send reset email. Please try again later.');
  }

  return new ApiResponse(200, null, 'If an account exists for this email, a reset link has been sent.').send(res);
});

// =====================================================================
// RESET PASSWORD
// =====================================================================
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Password reset token is invalid or has expired.');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await sendEmail({ to: user.email, subject: 'Your password was changed', template: 'passwordResetSuccess', data: { name: user.name } });
  await logActivity({ action: ACTIVITY_ACTIONS.PASSWORD_CHANGED, performedBy: user._id, performedByRole: user.role, req, description: 'Password reset via forgot-password flow' });

  return new ApiResponse(200, null, 'Password reset successfully. You can now log in.').send(res);
});

// =====================================================================
// CHANGE PASSWORD (logged-in user)
// =====================================================================
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  await sendEmail({ to: user.email, subject: 'Your password was changed', template: 'passwordResetSuccess', data: { name: user.name } });
  await logActivity({ action: ACTIVITY_ACTIONS.PASSWORD_CHANGED, performedBy: user._id, performedByRole: user.role, req, description: 'Password changed from account settings' });

  return new ApiResponse(200, null, 'Password changed successfully.').send(res);
});

module.exports = {
  registerCandidate,
  registerRecruiter,
  verifyOtp,
  resendOtp,
  login,
  adminLogin,
  refreshToken,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
