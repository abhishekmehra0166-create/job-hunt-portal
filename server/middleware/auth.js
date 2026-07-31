const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

/**
 * Verifies the access token (from Authorization header or httpOnly cookie),
 * loads the user, and attaches it to req.user. Blocks deactivated/blocked
 * accounts and tokens issued before the last password change.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw ApiError.unauthorized('You are not logged in. Please log in to continue.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Session expired. Please log in again.');
    }
    throw ApiError.unauthorized('Invalid token. Please log in again.');
  }

  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    throw ApiError.unauthorized('The user belonging to this token no longer exists.');
  }

  if (currentUser.changedPasswordAfter(decoded.iat)) {
    throw ApiError.unauthorized('Password was changed recently. Please log in again.');
  }

  if (currentUser.isBlocked) {
    throw ApiError.forbidden('Your account has been blocked. Contact support for assistance.');
  }

  if (!currentUser.isActive) {
    throw ApiError.forbidden('Your account is deactivated. Please reactivate to continue.');
  }

  req.user = currentUser;
  next();
});

/**
 * Role-based access control. Usage: restrictTo(ROLES.SUPER_ADMIN, ROLES.RECRUITER)
 */
const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action.'));
  }
  next();
};

/**
 * For recruiters only: ensures they're approved by admin before allowing
 * job-posting or company-management actions.
 */
const requireApprovedRecruiter = (req, res, next) => {
  if (req.user.recruiterStatus !== 'approved') {
    return next(
      ApiError.forbidden('Your recruiter account is not yet approved by the admin.')
    );
  }
  next();
};

/**
 * Like `protect`, but never throws — attaches req.user if a valid token
 * is present, otherwise proceeds as a guest. Used on public routes that
 * personalize behavior for logged-in users (e.g. recently-viewed jobs).
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const currentUser = await User.findById(decoded.id);
    if (currentUser && !currentUser.isBlocked && currentUser.isActive) {
      req.user = currentUser;
    }
  } catch {
    // Invalid/expired token on an optional route — proceed as guest
  }
  next();
});

module.exports = { protect, restrictTo, requireApprovedRecruiter, optionalAuth };
