import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  PlusCircle, 
  MoreVertical, 
  ExternalLink,
  BarChart3,
  CheckCircle,
  Clock
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { enrollmentService } from '../../services/enrollment.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROUTES } from '../../constants/routes';
import { Link } from 'react-router-dom';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import StudentProgressDetail from '../shared/StudentProgressDetail';

/**
 * @purpose Teacher's courses management and student tracking
 * @author EduMaster Architect
 */
export const TeacherCourses = () => {
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchCourses();
  }, [user?.uid]);

  const fetchCourses = async () => {
    if (!user?.uid) return;
    try {
      const data = await courseService.getAllCourses({ teacherId: user.uid });
      setCourses(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch courses' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewStudents = async (course: any) => {
    setSelectedCourse(course);
    setIsLoading(true);
    try {
      const data = await enrollmentService.getEnrollmentsByCourse(course.id, user?.uid);
      setEnrollments(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch enrollments' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !selectedCourse) return <Loader fullScreen />;

  if (selectedStudentId) {
    return <StudentProgressDetail studentId={selectedStudentId} onClose={() => setSelectedStudentId(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            My <span className="text-accent">Courses</span>
          </h1>
          <p className="text-slate-500 font-medium">Manage your content and track student progress.</p>
        </div>
        <Link to={ROUTES.TEACHER_LESSON_NEW} className="flex items-center gap-2 px-6 py-3 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-blue-100">
          <PlusCircle className="h-4 w-4" />
          Create New Content
        </Link>
      </div>

      {selectedCourse ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-4 mb-2">
            <button 
              onClick={() => setSelectedCourse(null)}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
            >
              <ExternalLink className="h-5 w-5 rotate-180" />
            </button>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              Students in <span className="text-accent">{selectedCourse.title}</span>
            </h2>
          </div>

          <div className="panel overflow-hidden">
            <div className="panel-header">
              <h3 className="panel-title">Enrolled Students</h3>
              <div className="badge bg-slate-100 text-slate-600 border-slate-200">{enrollments.length} Total</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {enrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-slate-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                            <img src={`https://picsum.photos/seed/${enr.userId}/50/50`} alt="Student" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">Student ID: {enr.userId.substring(0, 8)}...</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enrolled {new Date(enr.enrolledAt?.seconds * 1000).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-32 space-y-1.5">
                          <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                            <span className="text-slate-400">Progress</span>
                            <span className="text-accent">{enr.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${enr.progress}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                          enr.status === 'completed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-blue-50 text-accent border-blue-100"
                        )}>
                          {enr.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setSelectedStudentId(enr.userId)}
                          className="p-2 text-slate-400 hover:text-accent transition-colors"
                          title="View Full Progress"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {enrollments.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No students enrolled yet</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="panel group hover:border-accent/30 transition-all hover:shadow-xl hover:shadow-slate-200/50">
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                <img 
                  src={course.imageUrl || `https://picsum.photos/seed/${course.id}/400/250`} 
                  alt={course.title} 
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4">
                  <span className={cn(
                    "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-lg",
                    course.status === 'approved' ? "bg-emerald-500 text-white border-emerald-400" : "bg-warning text-white border-warning/50"
                  )}>
                    {course.status}
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight line-clamp-1">{course.title}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-1 line-clamp-2">{course.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-600">{course.enrollmentCount || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-600">{course.lessonCount || 0}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleViewStudents(course)}
                    className="flex items-center gap-2 text-[10px] font-black text-accent uppercase tracking-widest hover:underline"
                  >
                    View Students
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {courses.length === 0 && (
            <div className="col-span-full p-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
              <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-300 mb-4">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No courses found</h3>
              <p className="text-slate-500 max-w-xs mx-auto mt-2">You haven't created any courses yet. Start by creating your first course content.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Helper for ChevronRight since it's used but not imported in the main block
import { ChevronRight } from 'lucide-react';

export default TeacherCourses;
