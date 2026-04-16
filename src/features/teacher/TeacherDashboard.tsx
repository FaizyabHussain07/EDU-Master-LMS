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
  FileText,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { courseService } from '../../services/course.service';
import { enrollmentService } from '../../services/enrollment.service';
import { approvalService } from '../../services/approval.service';
import { assignmentService } from '../../services/assignment.service';
import { ROUTES } from '../../constants/routes';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/shared/Loader';

/**
 * @purpose Teacher dashboard overview
 * @author EduMaster Architect
 */
export const TeacherDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const teacherCourses = await courseService.getAllCourses({ teacherId: user?.uid });
        
        // Fetch enrollments for these courses to get real student count
        const allEnrollments: any[] = [];
        for (const course of teacherCourses) {
          const courseEnrollments = await enrollmentService.getEnrollmentsByCourse(course.id, user?.uid);
          allEnrollments.push(...courseEnrollments);
        }

        // Fetch submissions for these courses
        const allSubmissions: any[] = [];
        for (const course of teacherCourses) {
          const assignments = await assignmentService.getAssignmentsByCourse(course.id);
          for (const assignment of assignments) {
            const subs = await assignmentService.getSubmissionsByAssignment(assignment.id);
            allSubmissions.push(...subs.map((s: any) => ({ 
              ...s, 
              assignmentTitle: (assignment as any).title, 
              courseTitle: (course as any).title 
            })));
          }
        }

        const totalStudents = allEnrollments.length;
        const pendingSubmissions = allSubmissions.filter(s => s.status === 'pending').length;

        setStats([
          { label: 'My Students', value: totalStudents.toString(), icon: Users, color: 'blue' },
          { label: 'My Courses', value: teacherCourses.length.toString(), icon: BookOpen, color: 'green' },
          { label: 'Submissions', value: allSubmissions.length.toString(), icon: FileText, color: 'purple' },
          { label: 'Pending Grade', value: pendingSubmissions.toString(), icon: AlertCircle, color: 'orange' },
        ]);

        setRecentSubmissions(allSubmissions.slice(0, 5));
      } catch (error) {
        console.error('Failed to fetch teacher dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.uid) fetchDashboardData();
  }, [user?.uid]);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Teacher <span className="text-accent">Dashboard</span>
          </h1>
          <p className="text-slate-500 font-medium">Manage your courses and student interactions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to={ROUTES.TEACHER_SUBMISSIONS} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm text-xs uppercase tracking-widest">
            <FileText className="h-4 w-4" />
            Submissions
          </Link>
          <Link to={ROUTES.TEACHER_LESSON_NEW} className="flex items-center gap-2 px-4 py-2.5 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 text-xs uppercase tracking-widest">
            <PlusCircle className="h-4 w-4" />
            Create Lesson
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
        {/* Recent Submissions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Recent Student Submissions</h2>
              <Link to={ROUTES.TEACHER_SUBMISSIONS} className="text-[10px] font-black text-accent hover:underline uppercase tracking-widest">View All</Link>
            </div>
            <div className="divide-y divide-slate-50">
              {recentSubmissions.map((sub) => (
                <div key={sub.id} className="p-6 flex items-center justify-between hover:bg-slate-50/30 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                      <img src={`https://picsum.photos/seed/${sub.studentId}/50/50`} alt="Student" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Assignment: {sub.assignmentTitle}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Student ID: {sub.studentId.substring(0, 8)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formatDate(sub.submittedAt)}</span>
                    <Link to={ROUTES.TEACHER_SUBMISSIONS} className="px-4 py-1.5 bg-accent text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-600 transition-all">
                      Grade
                    </Link>
                  </div>
                </div>
              ))}
              {recentSubmissions.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No recent submissions</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Course Performance */}
        <div className="space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Course Performance</h2>
              <TrendingUp className="h-4 w-4 text-slate-300" />
            </div>
            <div className="p-6 space-y-8">
              {recentSubmissions.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No active course data</p>
                </div>
              ) : (
                recentSubmissions.slice(0, 2).map((sub, i) => (
                  <div key={i} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{sub.courseTitle}</p>
                      <span className="text-[10px] font-black text-success">+100%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent rounded-full" 
                        style={{ width: '100%' }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <span>Active Course</span>
                      <span>4.8 Rating</span>
                    </div>
                  </div>
                ))
              )}
              <div className="pt-4 mt-4 border-t border-slate-50">
                <button className="w-full py-3 text-[10px] font-black text-slate-400 hover:text-accent transition-colors uppercase tracking-widest border border-slate-100 rounded-xl hover:bg-slate-50">
                  View Full Analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
