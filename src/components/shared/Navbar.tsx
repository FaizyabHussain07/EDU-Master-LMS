import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, User, Menu, Bell } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROUTES } from '../../constants/routes';
import { cn } from '../../lib/utils';

/**
 * @purpose Shared navigation bar
 * @author EduMaster Architect
 */
export const Navbar = ({ isDashboard }: { isDashboard?: boolean }) => {
  const { user, isAuthenticated } = useAuthStore();
  const { toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  return (
    <nav className={cn(
      "h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40",
      isDashboard ? "shadow-sm" : ""
    )}>
      <div className="flex items-center gap-6">
        {isDashboard && (
          <button 
            onClick={toggleSidebar}
            className="p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
          >
            <Menu className="h-5 w-5 text-slate-600" />
          </button>
        )}
        <Link to={ROUTES.HOME} className="flex items-center gap-2 group">
          <div className="bg-primary p-1.5 rounded-lg group-hover:bg-accent transition-colors">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-primary uppercase">
            EduMaster<span className="text-accent">LMS</span>
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            <button className="p-2 hover:bg-slate-50 rounded-lg relative border border-transparent hover:border-slate-200 transition-all">
              <Bell className="h-5 w-5 text-slate-600" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-white"></span>
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2"></div>
            <Link 
              to={ROUTES.PROFILE}
              className="flex items-center gap-3 pl-1 pr-4 py-1 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-200 transition-all"
            >
              <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-5 w-5 text-slate-400" />
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-none">{user.name}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{user.role}</p>
              </div>
            </Link>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link 
              to={ROUTES.LOGIN}
              className="text-sm font-bold text-slate-600 hover:text-accent transition-colors uppercase tracking-wider"
            >
              Log in
            </Link>
            <Link 
              to={ROUTES.SIGNUP}
              className="px-5 py-2 text-sm font-bold text-white bg-accent hover:bg-blue-600 rounded-lg transition-all shadow-sm shadow-blue-100 uppercase tracking-wider"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
