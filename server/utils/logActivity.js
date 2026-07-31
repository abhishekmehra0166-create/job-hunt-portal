const ActivityLog = require('../models/ActivityLog');

/**
 * Fire-and-forget activity logger. Never throws — a logging failure
 * must not break the primary request flow.
 */
const logActivity = async ({
  action,
  performedBy,
  performedByRole,
  targetEntity,
  description,
  req,
  metadata,
}) => {
  try {
    await ActivityLog.create({
      action,
      performedBy,
      performedByRole,
      targetEntity,
      description,
      ipAddress: req?.ip,
      userAgent: req?.headers?.['user-agent'],
      metadata,
    });
  } catch (err) {
    console.error('[ActivityLog] Failed to record activity:', err.message);
  }
};

module.exports = logActivity;
