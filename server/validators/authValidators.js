const { body, param } = require('express-validator');

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
const passwordRule = (field = 'password') =>
  body(field)
    .matches(PASSWORD_REGEX)
    .withMessage('Password must be 8+ characters and include uppercase, lowercase, a number, and a symbol.');

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  passwordRule(),
  body('phone').optional().matches(/^\+?[0-9]{7,15}$/).withMessage('Valid phone number required'),
];

const verifyOtpValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits').isNumeric(),
];

const resendOtpValidator = [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()];

const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidator = [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()];

const resetPasswordValidator = [
  param('token').notEmpty().withMessage('Reset token is required'),
  passwordRule(),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordRule('newPassword'),
];

module.exports = {
  registerValidator,
  verifyOtpValidator,
  resendOtpValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
};
