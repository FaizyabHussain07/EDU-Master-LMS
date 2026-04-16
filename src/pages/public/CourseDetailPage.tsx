import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Clock, 
  BookOpen, 
  BarChart, 
  CheckCircle2, 
  Play, 
  ShieldCheck, 
  Users,
  ArrowLeft,
  Share2,
  Heart,
  Star,
  Award,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { enrollmentService } from '../../services/enrollment.service';
import { lessonService } from '../../services/lesson.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROUTES } from '../../constants/routes';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useEnrollmentStore } from '../../store/enrollmentStore';

// Helper for loader
const Loader2 = ({ className }: { className?: string }) => (
  <div className={cn("h-5 w-5 border-4 border-white/20 border-t-white rounded-full animate-spin", className)}></div>
);

/**
 * @purpose Detailed course view with enrollment option
 * @author EduMaster Architect
 */
export const CourseDetailPage = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(['main']);

  const { user, isAuthenticated } = useAuthStore();
  const { addToast } = useUIStore();
  const { addEnrollment } = useEnrollmentStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourseData = async () => {
      if (!courseId) return;
      try {
        const [courseData, lessonsData] = await Promise.all([
          courseService.getCourseById(courseId),
          lessonService.getLessonsByCourse(courseId)
        ]);

        if (!courseData) {
          navigate(ROUTES.COURSES);
          return;
        }

        setCourse(courseData);
        setLessons(lessonsData);
        
        if (isAuthenticated && user) {
          const enrollment = await enrollmentService.getEnrollment(user.uid, courseId);
          setIsEnrolled(!!enrollment);
        }
      } catch (error) {
        console.error('Failed to fetch course data:', error);
        addToast({ type: 'error', message: 'Course not found or failed to load' });
        navigate(ROUTES.COURSES);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourseData();
  }, [courseId, isAuthenticated, user, navigate]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN, { state: { from: { pathname: `/courses/${courseId}` } } });
      return;
    }

    if (!courseId || !user) return;

    setIsEnrolling(true);
    try {
      const enrollment = await enrollmentService.enrollStudent(user.uid, courseId);
      
      // Update local store
      addEnrollment({ ...enrollment, course });
      
      addToast({ type: 'success', message: 'Successfully enrolled! Happy learning.' });
      setIsEnrolled(true);
      
      // Redirect to Course Player
      navigate(`/student/courses/${courseId}`);
    } catch (error) {
      addToast({ type: 'error', message: error instanceof Error ? error.message : 'Enrollment failed' });
    } finally {
      setIsEnrolling(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  if (isLoading) return <Loader fullScreen />;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Hero Header */}
      <div className="bg-slate-900 text-white py-20 lg:py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent/5 blur-3xl rounded-full translate-x-1/2"></div>
        <div className="max-w-7xl mx-auto px-8 relative z-10">
          <div className="grid lg:grid-cols-3 gap-16 items-start">
            <div className="lg:col-span-2 space-y-10">
              <Link 
                to={ROUTES.COURSES}
                className="inline-flex items-center gap-3 text-accent font-black uppercase tracking-widest text-[10px] hover:text-blue-300 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Courses
              </Link>
              <h1 className="text-5xl lg:text-7xl font-black tracking-tight leading-[0.9] uppercase">
                {course.title}
              </h1>
              <p className="text-xl text-slate-400 leading-relaxed max-w-3xl font-medium">
                {course.description}
              </p>
              <div className="flex flex-wrap items-center gap-10 pt-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden border border-white/10 shadow-2xl">
                    <img 
                      src={course.teacherPhoto || `https://picsum.photos/seed/${course.teacherId}/100/100`} 
                      alt={course.teacherName} 
                      referrerPolicy="no-referrer" 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Instructor</p>
                    <p className="font-black text-white uppercase tracking-tight">{course.teacherName || 'Expert Instructor'}</p>
                  </div>
                </div>
                <div className="h-12 w-px bg-white/10 hidden sm:block"></div>
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Star className="h-6 w-6 fill-current" />
                    <span className="font-black text-2xl">4.8</span>
                  </div>
                  <span className="text-slate-500 font-black text-[10px] uppercase tracking-widest">(2,450 ratings)</span>
                </div>
                <div className="h-12 w-px bg-white/10 hidden sm:block"></div>
                <div className="flex items-center gap-3 text-slate-400">
                  <Users className="h-6 w-6" />
                  <span className="font-black text-[10px] uppercase tracking-widest">{course.enrollmentCount || 0} students enrolled</span>
                </div>
              </div>
            </div>

            {/* Floating Card */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:sticky lg:top-32 bg-white rounded-[40px] shadow-[0_50px_100px_-20px_rgba(15,23,42,0.25)] overflow-hidden border border-slate-100 text-slate-900 z-20"
            >
              <div className="aspect-video relative group">
                <img 
                  src={course.imageUrl || `https://picsum.photos/seed/${courseId}/800/600`} 
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="h-20 w-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-2xl">
                    <Play className="h-8 w-8 text-white fill-current ml-1" />
                  </div>
                </div>
              </div>
              <div className="p-10 space-y-10">
                <div className="flex items-end gap-3">
                  <span className="text-5xl font-black text-slate-900 tracking-tighter">
                    {course.price === 0 ? 'FREE' : `$${course.price}`}
                  </span>
                  {course.price > 0 && (
                    <span className="text-xl text-slate-300 line-through mb-2 font-black">$99.99</span>
                  )}
                </div>

                <div className="space-y-4">
                  <button 
                    onClick={isEnrolled ? () => navigate(`/student/courses/${courseId}`) : handleEnroll}
                    disabled={isEnrolling}
                    className={cn(
                      "w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-2xl",
                      isEnrolled 
                        ? "bg-success text-white hover:bg-emerald-600 shadow-emerald-100" 
                        : "bg-accent text-white hover:bg-blue-600 shadow-blue-100"
                    )}
                  >
                    {isEnrolling ? <Loader2 className="h-6 w-6" /> : (
                      isEnrolled ? 'Continue Learning' : 'Enroll Now'
                    )}
                  </button>
                  <button className="w-full py-5 rounded-2xl font-black text-slate-400 border-2 border-slate-100 hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest">
                    Add to Wishlist
                  </button>
                </div>

                <div className="space-y-6 pt-6 border-t border-slate-50">
                  <p className="font-black text-[10px] text-slate-400 uppercase tracking-widest">This course includes:</p>
                  <ul className="space-y-5">
                    {[
                      { icon: Play, text: `${lessons.length} video lessons` },
                      { icon: BookOpen, text: '12 downloadable resources' },
                      { icon: ShieldCheck, text: 'Full lifetime access' },
                      { icon: Award, text: 'Certificate of completion' },
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-4 text-xs font-black text-slate-600 uppercase tracking-widest">
                        <item.icon className="h-5 w-5 text-accent" />
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-center gap-10 pt-8 border-t border-slate-50">
                  <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest">
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest">
                    <Heart className="h-4 w-4" />
                    Wishlist
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Course Content Info */}
      <div className="max-w-7xl mx-auto px-8 py-32">
        <div className="lg:w-2/3 space-y-24">
          <section className="space-y-10">
            <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">What you'll <span className="text-accent">learn</span></h2>
            <div className="grid sm:grid-cols-2 gap-6 bg-slate-50 p-12 rounded-[40px] border border-slate-100">
              {[
                'Master the core concepts from scratch',
                'Build real-world professional projects',
                'Learn industry best practices and patterns',
                'Get certified and boost your career',
                'Access to exclusive community forums',
                'Lifetime updates to course content'
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="h-6 w-6 rounded-lg bg-success/10 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                  <span className="text-slate-600 font-medium leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-10">
            <div className="flex items-center justify-between">
              <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Course <span className="text-accent">Content</span></h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {lessons.length} Lessons • 4h 32m total
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="panel overflow-hidden border-2">
                <button 
                  onClick={() => toggleSection('main')}
                  className="w-full px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-6">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 font-black">
                      01
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Core Curriculum</h3>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lessons.length} Lessons</p>
                    </div>
                  </div>
                  {expandedSections.includes('main') ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                </button>
                
                <AnimatePresence>
                  {expandedSections.includes('main') && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-8 pb-6 divide-y divide-slate-50">
                        {lessons.map((lesson, idx) => (
                          <div key={lesson.id} className="py-5 flex items-center justify-between group">
                            <div className="flex items-center gap-5">
                              <div className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-all">
                                <Play className="h-3 w-3 fill-current" />
                              </div>
                              <div>
                                <h4 className="text-sm font-black text-slate-700 uppercase tracking-tight group-hover:text-accent transition-colors">
                                  {idx + 1}. {lesson.title}
                                </h4>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Video • 12:45</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest group-hover:text-slate-500 transition-colors">Preview</span>
                            </div>
                          </div>
                        ))}
                        {lessons.length === 0 && (
                          <div className="py-10 text-center text-slate-400 font-black text-[10px] uppercase tracking-widest">
                            No lessons published yet
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
