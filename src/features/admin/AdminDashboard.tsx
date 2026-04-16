import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  PlusCircle,
  MoreVertical,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
  Settings,
  Award,
  Layers,
  GraduationCap
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { userService } from '../../services/user.service';
import { courseService } from '../../services/course.service';
import { approvalService } from '../../services/approval.service';
import { categoryService } from '../../services/category.service';
import { ROUTES } from '../../constants/routes';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/shared/Loader';

/**
 * @purpose Admin dashboard overview
 * @author EduMaster Architect
 */
export const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [users, courses, requests, categories] = await Promise.all([
          userService.getAllUsers(),
          courseService.getAllCourses(),
          approvalService.getPendingRequests(),
          categoryService.getAllCategories()
        ]);

        const studentCount = users.filter((u: any) => u.role === 'student').length;
        const teacherCount = users.filter((u: any) => u.role === 'teacher').length;
        const activeCourses = courses.filter((c: any) => c.status === 'approved').length;

        setStats([
          { label: 'Total Students', value: studentCount.toString(), icon: Users, color: 'blue' },
          { label: 'Total Teachers', value: teacherCount.toString(), icon: GraduationCap, color: 'purple' },
          { label: 'Active Courses', value: activeCourses.toString(), icon: BookOpen, color: 'green' },
          { label: 'Categories', value: categories.length.toString(), icon: Layers, color: 'orange' },
        ]);

        setPendingRequests(requests.slice(0, 5)); // Show only top 5
      } catch (error) {
        console.error('Failed to fetch admin dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Admin <span className="text-accent">Console</span>
          </h1>
          <p className="text-slate-500 font-medium">System overview and management dashboard.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to={ROUTES.PROFILE} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm text-xs uppercase tracking-widest">
            <Settings className="h-4 w-4" />
            My Profile
          </Link>
          <Link to={ROUTES.ADMIN_COURSES} className="flex items-center gap-2 px-4 py-2.5 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 text-xs uppercase tracking-widest">
            <PlusCircle className="h-4 w-4" />
            Manage Courses
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card flex items-center gap-4">
            <div className={cn(
              "p-3 rounded-xl",
              stat.color === 'blue' ? "bg-blue-50 text-accent" :
              stat.color === 'green' ? "bg-emerald-50 text-success" :
              stat.color === 'purple' ? "bg-indigo-50 text-indigo-600" :
              "bg-amber-50 text-warning"
            )}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="stat-label uppercase tracking-widest text-[10px]">{stat.label}</p>
              <p className="stat-value text-2xl">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Pending Approvals */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Pending Approvals Queue</h2>
              <Link to={ROUTES.ADMIN_APPROVALS} className="text-[10px] font-black text-accent hover:underline uppercase tracking-widest">View All</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Request</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Teacher</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pendingRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 border border-slate-200">
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{request.data?.title || 'New Content'}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{request.type}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-lg bg-slate-200 overflow-hidden border border-slate-300">
                            <img src={`https://picsum.photos/seed/${request.teacherId}/50/50`} alt="Teacher" referrerPolicy="no-referrer" />
                          </div>
                          <span className="text-xs font-bold text-slate-600">Teacher ID: {request.teacherId.substring(0, 8)}...</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-400">{formatDate(request.createdAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={ROUTES.ADMIN_APPROVALS} className="px-4 py-1.5 bg-accent text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-600 transition-all">
                            Review
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pendingRequests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No pending requests</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">System Activity</h2>
              <div className="badge bg-success text-white">Live</div>
            </div>
            <div className="p-6 space-y-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 relative">
                  {i !== 4 && <div className="absolute left-5 top-10 bottom-0 w-px bg-slate-100"></div>}
                  <div className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 z-10 border border-slate-100 shadow-sm",
                    i === 1 ? "bg-blue-50 text-accent" :
                    i === 2 ? "bg-emerald-50 text-success" :
                    i === 3 ? "bg-indigo-50 text-indigo-600" :
                    "bg-amber-50 text-warning"
                  )}>
                    {i === 1 ? <Users className="h-5 w-5" /> :
                     i === 2 ? <CheckCircle className="h-5 w-5" /> :
                     i === 3 ? <Award className="h-5 w-5" /> :
                     <AlertCircle className="h-5 w-5" />}
                  </div>
                  <div className="flex-grow pb-2">
                    <p className="text-sm text-slate-600 leading-snug">
                      <span className="font-black text-slate-900 block mb-0.5 uppercase tracking-tight">
                        {i === 1 ? 'New Student' : i === 2 ? 'Course Approved' : i === 3 ? 'Certificate Issued' : 'New Request'}
                      </span>
                      {i === 1 ? 'Joined the platform' : i === 2 ? '"Mastering Figma" is now live' : i === 3 ? 'Issued to Michael Chen' : 'From Teacher David'}
                    </p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">15 mins ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
