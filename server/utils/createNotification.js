const Notification = require('../models/Notification');

/**
 * Creates an in-app notification. Never throws — notification failures
 * should never break the primary request (e.g. approving a recruiter).
 */
const createNotification = async ({ recipient, type, title, message, link, relatedEntity }) => {
  try {
    return await Notification.create({ recipient, type, title, message, link, relatedEntity });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err.message);
    return null;
  }
};

module.exports = createNotification;
