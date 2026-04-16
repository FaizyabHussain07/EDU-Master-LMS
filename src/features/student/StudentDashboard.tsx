import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  PlusCircle,
  ChevronRight,
  ArrowUpRight,
  FileText,
  Award
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { enrollmentService } from '../../services/enrollment.service';
import { courseService } from '../../services/course.service';
import { progressService } from '../../services/progress.service';
import { ROUTES } from '../../constants/routes';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import Loader from '../../components/shared/Loader';

/**
 * @purpose Student dashboard overview
 * @author EduMaster Architect
 */
export const StudentDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!user?.uid) return;
      try {
        const enrollments = await enrollmentService.getStudentEnrollments(user.uid);
        
        // Fetch progress for each course
        const coursesWithProgress = await Promise.all(
          enrollments.map(async (en: any) => {
            const progress = await progressService.getProgress(user.uid, en.courseId);
            
            // If denormalized data is missing, fetch it
            let courseTitle = en.courseTitle;
            let courseThumbnail = en.courseThumbnail;
            
            if (!courseTitle || !courseThumbnail) {
              const courseData = await courseService.getCourseById(en.courseId);
              if (courseData) {
                courseTitle = (courseData as any).title;
                courseThumbnail = (courseData as any).imageUrl;
              }
            }

            return { 
              ...en, 
              courseTitle,
              courseThumbnail,
              progress: progress?.progress || 0 
            };
          })
        );

        setEnrolledCourses(coursesWithProgress);

        const totalCompleted = coursesWithProgress.reduce((acc, curr) => acc + (curr.progress === 100 ? 1 : 0), 0);
        
        setStats([
          { label: 'Enrolled Courses', value: enrollments.length.toString(), icon: BookOpen, color: 'blue' },
          { label: 'Completed Courses', value: totalCompleted.toString(), icon: CheckCircle, color: 'green' },
          { label: 'Hours Learned', value: '12.5', icon: Clock, color: 'purple' },
          { label: 'Average Score', value: '88%', icon: TrendingUp, color: 'orange' },
        ]);
      } catch (error) {
        console.error('Failed to fetch student dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [user?.uid]);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Welcome back, <span className="text-accent">{user?.name.split(' ')[0]}!</span> 👋
          </h1>
          <p className="text-slate-500 font-medium">You've completed 65% of your weekly goal. Keep it up!</p>
        </div>
        <Link to={ROUTES.COURSES} className="flex items-center gap-2 px-6 py-3 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 text-xs uppercase tracking-widest">
          <PlusCircle className="h-4 w-4" />
          Browse New Courses
        </Link>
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
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Continue Learning</h2>
              <Link to={ROUTES.STUDENT_COURSES} className="text-[10px] font-black text-accent hover:underline uppercase tracking-widest">View All</Link>
            </div>
            <div className="p-6 space-y-4">
              {enrolledCourses.map((course) => (
                <div key={course.id} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex flex-col sm:flex-row gap-5 group hover:border-accent/30 hover:bg-white transition-all">
                  <div className="h-24 w-full sm:w-40 rounded-xl bg-slate-200 overflow-hidden shrink-0 border border-slate-200">
                    <img src={course.courseThumbnail || `https://picsum.photos/seed/${course.courseId}/300/200`} alt="Course" className="h-full w-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-black text-slate-900 group-hover:text-accent transition-colors leading-tight uppercase tracking-tight">
                        {course.courseTitle}
                      </h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span>Progress</span>
                        <span className="text-accent">{course.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent rounded-full shadow-sm transition-all duration-1000" 
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate(`/student/courses/${course.courseId}`)}
                      className="text-[10px] font-black text-accent flex items-center gap-1.5 uppercase tracking-widest group/btn"
                    >
                      Resume Lesson
                      <ArrowUpRight className="h-3 w-3 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
              {enrolledCourses.length === 0 && (
                <div className="p-12 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">You are not enrolled in any courses yet</p>
                  <Link to={ROUTES.COURSES} className="text-accent text-xs font-black uppercase tracking-widest mt-4 inline-block hover:underline">Browse Courses</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Upcoming Quizzes</h2>
              <div className="badge bg-warning text-white">2 Pending</div>
            </div>
            <div className="p-4 space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all cursor-pointer border border-transparent hover:border-slate-100 group">
                  <div className="h-10 w-10 rounded-xl bg-amber-50 text-warning flex items-center justify-center shrink-0 border border-amber-100 group-hover:bg-white">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Module {i} Quiz</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Due in 2 days</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-accent transition-colors" />
                </div>
              ))}
              <div className="pt-4 mt-4 border-t border-slate-50">
                <button className="w-full py-3 text-[10px] font-black text-slate-400 hover:text-accent transition-colors uppercase tracking-widest border border-slate-100 rounded-xl hover:bg-slate-50">
                  View Quiz Calendar
                </button>
              </div>
            </div>
          </div>

          {/* Certificates Card */}
          <div className="panel bg-accent text-white border-none shadow-xl shadow-blue-100">
            <div className="p-6 space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <Award className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight">Earn Certificates</h3>
                <p className="text-blue-100 text-xs font-medium mt-1">Complete courses and assessments to receive industry-recognized certificates.</p>
              </div>
              <Link to={ROUTES.STUDENT_CERTIFICATES} className="w-full py-3 bg-white text-accent font-black rounded-xl hover:bg-blue-50 transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                View My Certificates
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
