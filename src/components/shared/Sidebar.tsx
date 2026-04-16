import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Settings, 
  CheckSquare, 
  Award, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  FileText,
  BarChart3,
  GraduationCap,
  Layers
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROUTES } from '../../constants/routes';
import { ROLES } from '../../constants/roles';
import { authService } from '../../services/auth.service';
import { cn } from '../../lib/utils';

/**
 * @purpose Dashboard sidebar navigation
 * @author EduMaster Architect
 */
export const Sidebar = () => {
  const { user, clearUser } = useAuthStore();
  const { isSidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logoutUser();
    clearUser();
    navigate(ROUTES.LOGIN);
  };

  const menuItems = {
    [ROLES.ADMIN]: [
      { icon: LayoutDashboard, label: 'Dashboard', path: ROUTES.ADMIN_DASHBOARD },
      { icon: Users, label: 'Manage Users', path: ROUTES.ADMIN_USERS },
      { icon: BookOpen, label: 'Manage Courses', path: ROUTES.ADMIN_COURSES },
      { icon: Layers, label: 'Categories', path: ROUTES.ADMIN_CATEGORIES },
      { icon: CheckSquare, label: 'Approvals', path: ROUTES.ADMIN_APPROVALS },
      { icon: Award, label: 'Certificates', path: ROUTES.ADMIN_CERTIFICATES },
    ],
    [ROLES.TEACHER]: [
      { icon: LayoutDashboard, label: 'Dashboard', path: ROUTES.TEACHER_DASHBOARD },
      { icon: BookOpen, label: 'My Courses', path: ROUTES.TEACHER_COURSES },
      { icon: PlusCircle, label: 'Add Lesson', path: ROUTES.TEACHER_LESSON_NEW },
      { icon: CheckSquare, label: 'Add Quiz', path: ROUTES.TEACHER_QUIZ_NEW },
      { icon: FileText, label: 'Add Assignment', path: ROUTES.TEACHER_ASSIGNMENT_NEW },
      { icon: BarChart3, label: 'Submissions', path: ROUTES.TEACHER_SUBMISSIONS },
    ],
    [ROLES.STUDENT]: [
      { icon: LayoutDashboard, label: 'Dashboard', path: ROUTES.STUDENT_DASHBOARD },
      { icon: BookOpen, label: 'My Courses', path: ROUTES.STUDENT_COURSES },
      { icon: Award, label: 'Certificates', path: ROUTES.STUDENT_CERTIFICATES },
    ]
  };

  const currentMenu = menuItems[user?.role] || [];

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full bg-sidebar-bg z-50 transition-all duration-300 flex flex-col shadow-2xl",
      isSidebarOpen ? "w-64" : "w-20"
    )}>
      <div className="h-16 flex items-center px-6 border-b border-white/5">
        {isSidebarOpen ? (
          <div className="font-extrabold text-white text-lg tracking-tight uppercase">
            EduMaster<span className="text-accent">LMS</span>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <GraduationCap className="h-6 w-6 text-accent" />
          </div>
        )}
      </div>

      <nav className="flex-grow py-8 px-4 space-y-6 overflow-y-auto">
        <div>
          {isSidebarOpen && (
            <p className="px-3 mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Main Menu</p>
          )}
          <div className="space-y-1">
            {currentMenu.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative",
                  isActive 
                    ? "bg-white/5 text-white" 
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                )}
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn(
                      "h-5 w-5 shrink-0 transition-colors",
                      isSidebarOpen ? "" : "mx-auto"
                    )} />
                    {isSidebarOpen && <span className="text-sm font-bold tracking-tight">{item.label}</span>}
                    {isActive && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-accent rounded-l-full" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-danger/10 hover:text-danger transition-all group",
            isSidebarOpen ? "" : "justify-center"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {isSidebarOpen && <span className="text-sm font-bold tracking-tight">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
