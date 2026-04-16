import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Filter, ArrowRight, Play } from 'lucide-react';
import { enrollmentService } from '../../services/enrollment.service';
import { courseService } from '../../services/course.service';
import { progressService } from '../../services/progress.service';
import { useAuthStore } from '../../store/authStore';
import { Link, useNavigate } from 'react-router-dom';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { ROUTES } from '../../constants/routes';

/**
 * @purpose Student's enrolled courses page
 * @author EduMaster Architect
 */
export const MyCourses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyCourses = async () => {
      if (!user?.uid) return;
      try {
        const enrollments = await enrollmentService.getStudentEnrollments(user.uid);
        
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
              progress: progress?.progress || 0,
              lastActiveLesson: progress?.lastActiveLesson
            };
          })
        );

        setEnrolledCourses(coursesWithProgress);
      } catch (error) {
        console.error('Failed to fetch enrolled courses:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyCourses();
  }, [user?.uid]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            My <span className="text-accent">Courses</span>
          </h1>
          <p className="text-slate-500 font-medium">Continue where you left off and master your skills.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search my courses..." 
              className="pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-xs uppercase tracking-widest w-64"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : enrolledCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {enrolledCourses.map(course => (
            <div key={course.id} className="panel group overflow-hidden flex flex-col h-full">
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={course.courseThumbnail || `https://picsum.photos/seed/${course.courseId}/400/225`} 
                  alt={course.courseTitle} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <button 
                    onClick={() => navigate(`/student/courses/${course.courseId}`)}
                    className="h-14 w-14 rounded-full bg-white text-accent flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-transform duration-500"
                  >
                    <Play className="h-6 w-6 fill-current ml-1" />
                  </button>
                </div>
                <div className="absolute top-4 left-4">
                  <span className="badge bg-white/90 backdrop-blur-sm text-slate-900 border-none shadow-sm">
                    {course.progress}% Complete
                  </span>
                </div>
              </div>

              <div className="p-6 flex-grow flex flex-col space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight line-clamp-2 group-hover:text-accent transition-colors">
                    {course.courseTitle}
                  </h3>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent rounded-full transition-all duration-1000" 
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex-grow"></div>

                <button 
                  onClick={() => navigate(`/student/courses/${course.courseId}`)}
                  className="w-full py-3 bg-slate-50 text-slate-600 font-black rounded-xl hover:bg-accent hover:text-white transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 border border-slate-100 group-hover:border-accent"
                >
                  {course.progress === 100 ? 'Review Course' : 'Continue Learning'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 panel border-dashed border-2">
          <div className="inline-flex p-6 rounded-3xl bg-slate-50 text-slate-300 mb-6">
            <BookOpen className="h-10 w-10" />
          </div>
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">No courses yet</h3>
          <p className="text-slate-500 mt-2 max-w-xs mx-auto">You haven't enrolled in any courses yet. Start your learning journey today!</p>
          <Link to={ROUTES.COURSES} className="mt-8 px-8 py-4 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-blue-100 text-xs uppercase tracking-widest inline-flex items-center gap-2">
            Explore Courses
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
