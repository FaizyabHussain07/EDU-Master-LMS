/**
 * @purpose Route path constants
 * @author EduMaster Architect
 */
export const ROUTES = {
  // Public
  HOME: '/',
  COURSES: '/courses',
  COURSE_DETAIL: '/courses/:courseId',
  ABOUT: '/about',
  CONTACT: '/contact',

  // Auth
  LOGIN: '/login',
  SIGNUP: '/signup',
  RESET_PASSWORD: '/reset-password',

  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_COURSES: '/admin/courses',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_APPROVALS: '/admin/approvals',
  ADMIN_CERTIFICATES: '/admin/certificates',

  // Teacher
  TEACHER_DASHBOARD: '/teacher',
  TEACHER_COURSES: '/teacher/courses',
  TEACHER_LESSON_NEW: '/teacher/lessons/new',
  TEACHER_QUIZ_NEW: '/teacher/quizzes/new',
  TEACHER_ASSIGNMENT_NEW: '/teacher/assignments/new',
  TEACHER_STUDENTS: '/teacher/students',
  TEACHER_SUBMISSIONS: '/teacher/submissions',

  // Student
  STUDENT_DASHBOARD: '/student',
  STUDENT_COURSES: '/student/courses',
  STUDENT_CERTIFICATES: '/student/certificates',
  STUDENT_COURSE_PLAYER: '/student/courses/:courseId',
  STUDENT_QUIZ_ATTEMPT: '/student/quiz/:quizId',
  STUDENT_ASSIGNMENT_SUBMIT: '/student/assignments/:id',
  STUDENT_PROGRESS: '/student/progress',

  // Shared
  PROFILE: '/profile',
  UNAUTHORIZED: '/unauthorized',
} as const;
