// ============================================================
// Centralized enums/constants — single source of truth so model
// schemas, controllers, and validators never drift out of sync.
// ============================================================

const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  RECRUITER: 'recruiter',
  CANDIDATE: 'candidate',
});

const RECRUITER_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

const COMPANY_STATUS = Object.freeze({
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
});

const JOB_STATUS = Object.freeze({
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  ARCHIVED: 'archived',
  CLOSED: 'closed',
  EXPIRED: 'expired',
});

const EMPLOYMENT_TYPE = Object.freeze({
  FULL_TIME: 'full_time',
  PART_TIME: 'part_time',
  CONTRACT: 'contract',
  INTERNSHIP: 'internship',
});

const WORK_MODE = Object.freeze({
  REMOTE: 'remote',
  HYBRID: 'hybrid',
  ONSITE: 'onsite',
});

const APPLICATION_STATUS = Object.freeze({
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

const NOTIFICATION_TYPE = Object.freeze({
  APPROVAL: 'approval',
  REJECTION: 'rejection',
  APPLICATION: 'application',
  INTERVIEW: 'interview',
  SELECTION: 'selection',
  PASSWORD_RESET: 'password_reset',
  COMPANY_VERIFIED: 'company_verified',
  ANNOUNCEMENT: 'announcement',
  SYSTEM: 'system',
});

const ACTIVITY_ACTIONS = Object.freeze({
  USER_LOGIN: 'user_login',
  RECRUITER_LOGIN: 'recruiter_login',
  ADMIN_LOGIN: 'admin_login',
  USER_REGISTER: 'user_register',
  JOB_CREATED: 'job_created',
  JOB_UPDATED: 'job_updated',
  JOB_DELETED: 'job_deleted',
  JOB_STATUS_CHANGED: 'job_status_changed',
  APPLICATION_SUBMITTED: 'application_submitted',
  APPLICATION_WITHDRAWN: 'application_withdrawn',
  APPLICATION_STATUS_CHANGED: 'application_status_changed',
  RECRUITER_APPROVED: 'recruiter_approved',
  RECRUITER_REJECTED: 'recruiter_rejected',
  COMPANY_SUBMITTED: 'company_submitted',
  COMPANY_VERIFIED: 'company_verified',
  COMPANY_REJECTED: 'company_rejected',
  PASSWORD_CHANGED: 'password_changed',
  ACCOUNT_BLOCKED: 'account_blocked',
  ACCOUNT_UNBLOCKED: 'account_unblocked',
  ACCOUNT_DELETED: 'account_deleted',
  INTERVIEW_SCHEDULED: 'interview_scheduled',
});

const RESUME_TYPES = ['pdf', 'doc', 'docx'];

module.exports = {
  ROLES,
  RECRUITER_STATUS,
  COMPANY_STATUS,
  JOB_STATUS,
  EMPLOYMENT_TYPE,
  WORK_MODE,
  APPLICATION_STATUS,
  NOTIFICATION_TYPE,
  ACTIVITY_ACTIONS,
  RESUME_TYPES,
};
