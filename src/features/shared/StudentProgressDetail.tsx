import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Award,
  ChevronRight,
  User,
  Mail
} from 'lucide-react';
import { enrollmentService } from '../../services/enrollment.service';
import { courseService } from '../../services/course.service';
import { userService } from '../../services/user.service';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';

interface StudentProgressDetailProps {
  studentId: string;
  onClose?: () => void;
}

/**
 * @purpose Detailed view of a student's progress across all courses
 * @author EduMaster Architect
 */
const StudentProgressDetail: React.FC<StudentProgressDetailProps> = ({ studentId, onClose }) => {
  const [student, setStudent] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [studentId]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [studentData, enrollmentData] = await Promise.all([
        userService.getUserById(studentId),
        enrollmentService.getEnrollmentsByUser(studentId)
      ]);

      setStudent(studentData);

      // Fetch course details for each enrollment
      const enrichedEnrollments = await Promise.all(
        enrollmentData.map(async (enr: any) => {
          const course = await courseService.getCourseById(enr.courseId);
          return { ...enr, course };
        })
      );

      setEnrollments(enrichedEnrollments);
    } catch (error) {
      console.error('Failed to fetch student progress:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <div className="p-12 flex justify-center"><Loader /></div>;
  if (!student) return <div className="p-12 text-center font-bold text-slate-400 uppercase tracking-widest">Student not found</div>;

  const totalCourses = enrollments.length;
  const completedCourses = enrollments.filter(e => e.progress === 100).length;
  const averageProgress = totalCourses > 0 
    ? Math.round(enrollments.reduce((acc, curr) => acc + curr.progress, 0) / totalCourses) 
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-2xl bg-slate-100 overflow-hidden border-2 border-white shadow-xl">
            <img 
              src={student.photoURL || `https://picsum.photos/seed/${student.id}/200/200`} 
              alt={student.name} 
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{student.name}</h2>
            <div className="flex flex-col gap-1 mt-1">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Mail className="h-4 w-4" />
                {student.email}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <Clock className="h-3.5 w-3.5" />
                Joined {formatDate(student.createdAt)}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
            <span className="text-xs font-black text-accent uppercase tracking-widest">{student.status || 'Active'}</span>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400">
              <ChevronRight className="h-6 w-6 rotate-180" />
            </button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="panel p-6 bg-gradient-to-br from-blue-600 to-accent text-white border-none shadow-xl shadow-blue-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <BookOpen className="h-5 w-5" />
            </div>
            <TrendingUp className="h-4 w-4 text-white/60" />
          </div>
          <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">Enrolled Courses</p>
          <h3 className="text-3xl font-black mt-1">{totalCourses}</h3>
        </div>

        <div className="panel p-6 bg-white border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <Award className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Completed</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{completedCourses}</h3>
        </div>

        <div className="panel p-6 bg-white border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="h-2 w-12 bg-purple-100 rounded-full overflow-hidden">
              <div className="h-full bg-purple-600" style={{ width: `${averageProgress}%` }}></div>
            </div>
          </div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Avg. Progress</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">{averageProgress}%</h3>
        </div>
      </div>

      {/* Course Progress List */}
      <div className="panel overflow-hidden">
        <div className="panel-header">
          <h2 className="panel-title">Course Breakdown</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {enrollments.map((enr) => (
            <div key={enr.id} className="p-6 hover:bg-slate-50/50 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4 flex-grow">
                  <div className="h-14 w-24 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 shrink-0">
                    <img 
                      src={enr.course?.imageUrl || `https://picsum.photos/seed/${enr.courseId}/200/150`} 
                      alt={enr.course?.title} 
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 leading-tight">{enr.course?.title || 'Unknown Course'}</h4>
                    <p className="text-xs font-medium text-slate-500 mt-1">
                      Enrolled on {formatDate(enr.enrolledAt)}
                    </p>
                  </div>
                </div>

                <div className="w-full md:w-64 space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-accent">{enr.progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-1000",
                        enr.progress === 100 ? "bg-emerald-500" : "bg-accent"
                      )} 
                      style={{ width: `${enr.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <span className={cn(
                    "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                    enr.status === 'completed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-blue-50 text-accent border-blue-100"
                  )}>
                    {enr.status}
                  </span>
                  <button className="p-2 text-slate-400 hover:text-accent transition-colors">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {enrollments.length === 0 && (
            <div className="p-20 text-center">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No active enrollments found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProgressDetail;
