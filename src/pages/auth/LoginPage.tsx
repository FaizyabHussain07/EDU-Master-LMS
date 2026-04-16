import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, GraduationCap } from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROUTES } from '../../constants/routes';

/**
 * @purpose User login page
 * @author EduMaster Architect
 */
export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { setUser, setError } = useAuthStore();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || ROUTES.STUDENT_DASHBOARD;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const user = await authService.loginUser(email, password);
      addToast({ type: 'success', message: 'Welcome back to EduMaster!' });
      
      // Role-based redirection
      if (location.state?.from) {
        navigate(location.state.from.pathname, { replace: true });
      } else {
        const role = (user as any).role;
        if (role === 'admin') navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
        else if (role === 'teacher') navigate(ROUTES.TEACHER_DASHBOARD, { replace: true });
        else navigate(ROUTES.STUDENT_DASHBOARD, { replace: true });
      }
    } catch (error) {
      const message = error.code === 'auth/user-not-found' ? 'User not found' : 
                      error.code === 'auth/wrong-password' ? 'Invalid password' : 
                      'Failed to login. Please check your credentials.';
      setError(message);
      addToast({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex p-4 rounded-2xl bg-primary text-white mb-4 shadow-xl shadow-slate-200">
          <GraduationCap className="h-10 w-10" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">
          Welcome <span className="text-accent">Back</span>
        </h2>
        <p className="text-slate-500 font-medium">Please enter your details to sign in</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-accent transition-colors" />
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
              <Link to={ROUTES.RESET_PASSWORD} className="text-[10px] font-black text-accent hover:underline uppercase tracking-widest">
                Forgot password?
              </Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-accent transition-colors" />
              <input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
              />
            </div>
          </div>
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-accent text-white font-black rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-3 group uppercase tracking-widest text-sm"
        >
          {isSubmitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              Sign in
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
        Don't have an account?{' '}
        <Link to={ROUTES.SIGNUP} className="text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;
