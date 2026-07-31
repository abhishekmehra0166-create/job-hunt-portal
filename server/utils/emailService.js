const transporter = require('../config/mailer');
const emailTemplates = require('../templates/emails/emailTemplates');

/**
 * sendEmail({ to, subject, template, data })
 * `template` must be a key in emailTemplates; `data` is passed to the
 * template function to render the final HTML.
 */
const sendEmail = async ({ to, subject, template, data }) => {
  const templateFn = emailTemplates[template];
  if (!templateFn) {
    throw new Error(`Unknown email template: ${template}`);
  }

  const html = templateFn(data);

  await transporter.sendMail({
    from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM_ADDRESS}>`,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;
