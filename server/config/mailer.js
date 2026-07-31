const nodemailer = require('nodemailer');

/**
 * Reusable SMTP transporter. Verified once at boot (see server.js) so
 * misconfigured email credentials fail loudly instead of silently.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

module.exports = transporter;
