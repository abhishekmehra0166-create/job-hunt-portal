// Mirrors server/utils/constants.js ROLES — keep in sync manually since
// client and server are separate npm packages.
export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  RECRUITER: 'recruiter',
  CANDIDATE: 'candidate',
});

export const APPLICATION_STATUS = Object.freeze({
  APPLIED: 'applied',
  VIEWED: 'viewed',
  UNDER_REVIEW: 'under_review',
  SHORTLISTED: 'shortlisted',
  INTERVIEW_SCHEDULED: 'interview_scheduled',
  INTERVIEW_COMPLETED: 'interview_completed',
  SELECTED: 'selected',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
});

export const JOB_STATUS = Object.freeze({
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  ARCHIVED: 'archived',
  CLOSED: 'closed',
  EXPIRED: 'expired',
});
