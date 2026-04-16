import { useAuthStore } from '../store/authStore';
import { ROLES } from '../constants/roles';

/**
 * @purpose Auth state and role helpers hook
 * @author EduMaster Architect
 */
export const useAuth = () => {
  const { user, isAuthenticated, isLoading } = useAuthStore();

  const isAdmin = user?.role === ROLES.ADMIN;
  const isTeacher = user?.role === ROLES.TEACHER;
  const isStudent = user?.role === ROLES.STUDENT;

  const hasRole = (roles: string[]) => user?.role && roles.includes(user.role);

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin,
    isTeacher,
    isStudent,
    hasRole
  };
};
