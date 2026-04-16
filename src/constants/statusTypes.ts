/**
 * @purpose Status enums for various entities
 * @author EduMaster Architect
 */
export const COURSE_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const ENROLLMENT_STATUS = {
  ENROLLED: 'enrolled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  DROPPED: 'dropped',
} as const;

export const SUBMISSION_STATUS = {
  SUBMITTED: 'submitted',
  REVIEWED: 'reviewed',
  GRADED: 'graded',
} as const;

export const REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const USER_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  DROPPED: 'dropped',
  COMPLETED: 'completed',
} as const;
