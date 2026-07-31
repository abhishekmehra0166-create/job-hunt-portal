const baseLayout = require('./baseLayout');

const button = (url, label) => `
  <a href="${url}" style="display:inline-block;margin-top:20px;padding:12px 28px;background-color:#1a56db;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">
    ${label}
  </a>
`;

const emailTemplates = {
  otp: ({ name, otp }) =>
    baseLayout({
      title: 'Verify your email',
      preheader: `Your OTP is ${otp}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Thanks for signing up on Job Hunt. Use the OTP below to verify your email address. This code expires in 10 minutes.</p>
        <p style="text-align:center;margin:28px 0;">
          <span style="display:inline-block;font-size:32px;letter-spacing:8px;font-weight:700;color:#1a56db;background:#eff6ff;padding:14px 24px;border-radius:8px;">${otp}</span>
        </p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    }),

  welcome: ({ name }) =>
    baseLayout({
      title: 'Welcome to Job Hunt',
      preheader: 'Your account is ready',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your email has been verified and your Job Hunt account is now active. Complete your profile to start getting noticed by top recruiters.</p>
      `,
    }),

  recruiterApproved: ({ name, loginUrl }) =>
    baseLayout({
      title: 'Recruiter account approved',
      preheader: 'You can now log in and post jobs',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Great news — your recruiter account has been reviewed and <strong>approved</strong> by our admin team. You can now log in and start posting jobs.</p>
        ${button(loginUrl, 'Log In to Job Hunt')}
      `,
    }),

  recruiterRejected: ({ name, reason }) =>
    baseLayout({
      title: 'Recruiter application update',
      preheader: 'Update on your recruiter application',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Thank you for your interest in Job Hunt. After review, we're unable to approve your recruiter account at this time.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>If you believe this was a mistake or have additional information, please contact our support team.</p>
      `,
    }),

  forgotPassword: ({ name, resetUrl }) =>
    baseLayout({
      title: 'Reset your password',
      preheader: 'Reset your Job Hunt password',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>We received a request to reset your password. This link is valid for 30 minutes.</p>
        ${button(resetUrl, 'Reset Password')}
        <p style="margin-top:20px;">If you didn't request this, please ignore this email — your password will remain unchanged.</p>
      `,
    }),

  passwordResetSuccess: ({ name }) =>
    baseLayout({
      title: 'Password changed',
      preheader: 'Your password was successfully changed',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>This confirms that your Job Hunt password was successfully changed. If you did not make this change, contact support immediately.</p>
      `,
    }),

  interviewScheduled: ({ name, jobTitle, companyName, date, time, location, meetLink, message }) =>
    baseLayout({
      title: 'Interview scheduled',
      preheader: `Interview for ${jobTitle} at ${companyName}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Congratulations! <strong>${companyName}</strong> has scheduled an interview for the position of <strong>${jobTitle}</strong>.</p>
        <table style="width:100%;margin:20px 0;border-collapse:collapse;">
          <tr><td style="padding:8px 0;color:#6b7280;">Date</td><td style="padding:8px 0;font-weight:600;">${date}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Time</td><td style="padding:8px 0;font-weight:600;">${time}</td></tr>
          ${location ? `<tr><td style="padding:8px 0;color:#6b7280;">Location</td><td style="padding:8px 0;font-weight:600;">${location}</td></tr>` : ''}
          ${meetLink ? `<tr><td style="padding:8px 0;color:#6b7280;">Meeting Link</td><td style="padding:8px 0;"><a href="${meetLink}">${meetLink}</a></td></tr>` : ''}
        </table>
        ${message ? `<p><strong>Message from recruiter:</strong> ${message}</p>` : ''}
      `,
    }),

  applicationSubmitted: ({ name, jobTitle, companyName }) =>
    baseLayout({
      title: 'Application submitted',
      preheader: `You applied to ${jobTitle}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been submitted successfully. You can track its status from your dashboard.</p>
      `,
    }),

  candidateSelected: ({ name, jobTitle, companyName }) =>
    baseLayout({
      title: "You've been selected!",
      preheader: `Congratulations from ${companyName}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>🎉 Congratulations! You have been <strong>selected</strong> for the position of <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. The recruiter will reach out with next steps shortly.</p>
      `,
    }),

  candidateRejected: ({ name, jobTitle, companyName }) =>
    baseLayout({
      title: 'Application update',
      preheader: `Update on your application to ${companyName}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Thank you for applying for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. After careful consideration, the recruiter has decided to move forward with other candidates at this time.</p>
        <p>Don't be discouraged — keep exploring more opportunities on Job Hunt.</p>
      `,
    }),

  companyVerified: ({ name, companyName }) =>
    baseLayout({
      title: 'Company verified',
      preheader: `${companyName} is now verified`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your company profile for <strong>${companyName}</strong> has been verified by our admin team. You can now start posting jobs on Job Hunt.</p>
      `,
    }),

  companyRejected: ({ name, companyName, reason }) =>
    baseLayout({
      title: 'Company verification update',
      preheader: `Update on ${companyName}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>We were unable to verify your company profile for <strong>${companyName}</strong>.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>Please update your company details and resubmit for verification.</p>
      `,
    }),
};

module.exports = emailTemplates;
