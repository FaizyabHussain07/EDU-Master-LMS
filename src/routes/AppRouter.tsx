import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { ROLES } from '../constants/roles';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import Loader from '../components/shared/Loader';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout';

// Pages - Public
const HomePage = lazy(() => import('../pages/public/HomePage'));
const CoursesPage = lazy(() => import('../pages/public/CoursesPage'));
const CourseDetailPage = lazy(() => import('../pages/public/CourseDetailPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));

// Pages - Auth
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const SignupPage = lazy(() => import('../pages/auth/SignupPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));

// Pages - Private
const AdminDashboard = lazy(() => import('../features/admin/AdminDashboard'));
const ManageUsers = lazy(() => import('../features/admin/ManageUsers'));
const ManageCourses = lazy(() => import('../features/admin/ManageCourses'));
const ManageCategories = lazy(() => import('../features/admin/ManageCategories'));
const ManageCertificates = lazy(() => import('../features/admin/ManageCertificates'));
const ApprovalRequests = lazy(() => import('../features/admin/ApprovalRequests'));

const TeacherDashboard = lazy(() => import('../features/teacher/TeacherDashboard'));
const CreateLessonRequest = lazy(() => import('../features/teacher/CreateLessonRequest'));
const CreateQuizRequest = lazy(() => import('../features/teacher/CreateQuizRequest'));
const CreateAssignmentRequest = lazy(() => import('../features/teacher/CreateAssignmentRequest'));
const TeacherSubmissions = lazy(() => import('../features/teacher/TeacherSubmissions'));
const TeacherCourses = lazy(() => import('../features/teacher/TeacherCourses'));

const StudentDashboard = lazy(() => import('../features/student/StudentDashboard'));
const MyCourses = lazy(() => import('../features/student/MyCourses'));
const CoursePlayer = lazy(() => import('../features/student/CoursePlayer'));
const ProfilePage = lazy(() => import('../pages/private/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

/**
 * @purpose Main application router
 * @author EduMaster Architect
 */
export const AppRouter = () => {
  return (
    <Suspense fallback={<Loader fullScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.COURSES} element={<CoursesPage />} />
          <Route path={ROUTES.COURSE_DETAIL} element={<CourseDetailPage />} />
          <Route path={ROUTES.ABOUT} element={<AboutPage />} />
          <Route path={ROUTES.CONTACT} element={<ContactPage />} />
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          
          {/* Admin Routes */}
          <Route path={ROUTES.ADMIN_DASHBOARD} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminDashboard />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.ADMIN_USERS} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <ManageUsers />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.ADMIN_COURSES} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <ManageCourses />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.ADMIN_CATEGORIES} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <ManageCategories />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.ADMIN_APPROVALS} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <ApprovalRequests />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.ADMIN_CERTIFICATES} element={
            <RoleBasedRoute allowedRoles={[ROLES.ADMIN]}>
              <ManageCertificates />
            </RoleBasedRoute>
          } />
          
          {/* Teacher Routes */}
          <Route path={ROUTES.TEACHER_DASHBOARD} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <TeacherDashboard />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.TEACHER_LESSON_NEW} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <CreateLessonRequest />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.TEACHER_QUIZ_NEW} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <CreateQuizRequest />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.TEACHER_ASSIGNMENT_NEW} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <CreateAssignmentRequest />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.TEACHER_SUBMISSIONS} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <TeacherSubmissions />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.TEACHER_COURSES} element={
            <RoleBasedRoute allowedRoles={[ROLES.TEACHER]}>
              <TeacherCourses />
            </RoleBasedRoute>
          } />
          
          {/* Student Routes */}
          <Route path={ROUTES.STUDENT_DASHBOARD} element={
            <RoleBasedRoute allowedRoles={[ROLES.STUDENT]}>
              <StudentDashboard />
            </RoleBasedRoute>
          } />
          <Route path={ROUTES.STUDENT_COURSES} element={
            <RoleBasedRoute allowedRoles={[ROLES.STUDENT]}>
              <MyCourses />
            </RoleBasedRoute>
          } />
        </Route>

        {/* Special Route: Course Player (No Sidebar/Navbar) */}
        <Route path={ROUTES.STUDENT_COURSE_PLAYER} element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={[ROLES.STUDENT]}>
              <CoursePlayer />
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
