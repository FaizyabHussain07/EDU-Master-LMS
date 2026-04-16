import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  CheckCircle, 
  Lock, 
  Menu,
  X,
  Award,
  BookOpen,
  FileText,
  CheckSquare
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { lessonService } from '../../services/lesson.service';
import { progressService } from '../../services/progress.service';
import { quizService } from '../../services/quiz.service';
import { assignmentService } from '../../services/assignment.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import LessonViewer from '../../components/shared/LessonViewer';
import ProgressTracker from '../../components/shared/ProgressTracker';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { ROUTES } from '../../constants/routes';
import QuizAttempt from './QuizAttempt';
import AssignmentSubmissionForm from './AssignmentSubmissionForm';
import CourseFeedback from './CourseFeedback';
import { Star } from 'lucide-react';

/**
 * @purpose Main learning interface for students
 * @author EduMaster Architect
 */
export const CoursePlayer = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const navigate = useNavigate();

  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  
  const [activeQuiz, setActiveQuiz] = useState<any>(null);
  const [activeAssignment, setActiveAssignment] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    const fetchCourseData = async () => {
      if (!courseId || !user) return;
      try {
        const [courseData, lessonsData, quizzesData, assignmentsData, progressData] = await Promise.all([
          courseService.getCourseById(courseId),
          lessonService.getLessonsByCourse(courseId),
          quizService.getQuizzesByCourse(courseId),
          assignmentService.getAssignmentsByCourse(courseId),
          progressService.getProgress(user.uid, courseId)
        ]);

        setCourse(courseData);
        setLessons(lessonsData);
        setQuizzes(quizzesData);
        setAssignments(assignmentsData);
        setCompletedLessons(Object.keys(progressData?.completedLessons || {}));
        
        if (lessonsData.length > 0) {
          const lastLesson = lessonsData.find(l => l.id === progressData?.lastActiveLesson) || lessonsData[0];
          setActiveLesson(lastLesson);
        }
      } catch (error) {
        addToast({ type: 'error', message: 'Failed to load course content' });
        navigate(ROUTES.STUDENT_COURSES);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseData();
  }, [courseId, user?.uid]);

  const handleLessonComplete = async () => {
    if (!user || !course || !activeLesson) return;
    
    try {
      const newProgress = await progressService.markLessonComplete(
        user.uid, 
        course.id, 
        activeLesson.id, 
        lessons.length
      );
      
      setCompletedLessons(prev => [...new Set([...prev, activeLesson.id])]);
      addToast({ type: 'success', message: 'Lesson marked as complete!' });

      // Auto-advance to next lesson
      const currentIndex = lessons.findIndex(l => l.id === activeLesson.id);
      if (currentIndex < lessons.length - 1) {
        setActiveLesson(lessons[currentIndex + 1]);
      } else if (newProgress === 100) {
        addToast({ type: 'success', message: 'Congratulations! You have completed the course!' });
      }
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to update progress' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Lesson List */}
      <aside className={cn(
        "bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-20 shadow-xl",
        isSidebarOpen ? "w-80" : "w-0 overflow-hidden"
      )}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight line-clamp-1">{course?.title}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Course Content</p>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-8">
          {/* Progress Tracker */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <ProgressTracker 
              courseId={courseId!} 
              userId={user!.uid} 
              totalLessons={lessons.length} 
            />
          </div>

          {/* Lessons */}
          <div className="space-y-2">
            <h4 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Lessons</h4>
            {lessons.map((lesson, idx) => (
              <button
                key={lesson.id}
                onClick={() => setActiveLesson(lesson)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group",
                  activeLesson?.id === lesson.id 
                    ? "bg-accent text-white shadow-lg shadow-blue-100" 
                    : "hover:bg-slate-50 text-slate-600"
                )}
              >
                <div className={cn(
                  "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors",
                  activeLesson?.id === lesson.id 
                    ? "bg-white/20 border-white/20 text-white" 
                    : completedLessons.includes(lesson.id)
                      ? "bg-success/10 border-success/20 text-success"
                      : "bg-slate-100 border-slate-200 text-slate-400 group-hover:bg-white"
                )}>
                  {completedLessons.includes(lesson.id) ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-[10px] font-black">{idx + 1}</span>
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-bold truncate">{lesson.title}</p>
                  <p className={cn(
                    "text-[9px] font-black uppercase tracking-widest mt-0.5",
                    activeLesson?.id === lesson.id ? "text-white/70" : "text-slate-400"
                  )}>
                    {lesson.type === 'video' ? 'Video' : 'Document'}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Quizzes & Assignments */}
          {(quizzes.length > 0 || assignments.length > 0) && (
            <div className="space-y-4">
              <h4 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Assessments</h4>
              <div className="space-y-2">
                {quizzes.map(quiz => (
                  <button
                    key={quiz.id}
                    onClick={() => {
                      setActiveQuiz(quiz);
                      setActiveLesson(null);
                      setActiveAssignment(null);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left border border-transparent group",
                      activeQuiz?.id === quiz.id ? "bg-amber-500 text-white shadow-lg shadow-amber-100" : "hover:bg-amber-50 text-slate-600 hover:border-amber-100"
                    )}
                  >
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors",
                      activeQuiz?.id === quiz.id ? "bg-white/20 border-white/20 text-white" : "bg-amber-50 text-warning border-amber-100 group-hover:bg-white"
                    )}>
                      <CheckSquare className="h-4 w-4" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-xs font-bold truncate">{quiz.title}</p>
                      <p className={cn(
                        "text-[9px] font-black uppercase tracking-widest mt-0.5",
                        activeQuiz?.id === quiz.id ? "text-white/70" : "text-warning"
                      )}>Quiz</p>
                    </div>
                  </button>
                ))}
                {assignments.map(assignment => (
                  <button
                    key={assignment.id}
                    onClick={() => {
                      setActiveAssignment(assignment);
                      setActiveLesson(null);
                      setActiveQuiz(null);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left border border-transparent group",
                      activeAssignment?.id === assignment.id ? "bg-emerald-500 text-white shadow-lg shadow-emerald-100" : "hover:bg-emerald-50 text-slate-600 hover:border-emerald-100"
                    )}
                  >
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors",
                      activeAssignment?.id === assignment.id ? "bg-white/20 border-white/20 text-white" : "bg-emerald-50 text-success border-emerald-100 group-hover:bg-white"
                    )}>
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-xs font-bold truncate">{assignment.title}</p>
                      <p className={cn(
                        "text-[9px] font-black uppercase tracking-widest mt-0.5",
                        activeAssignment?.id === assignment.id ? "text-white/70" : "text-success"
                      )}>Assignment</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-full relative">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
            >
              {isSidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="h-6 w-px bg-slate-100 mx-2"></div>
            <button 
              onClick={() => navigate(ROUTES.STUDENT_COURSES)}
              className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest flex items-center gap-2 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Dashboard
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowFeedback(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-warning/10 text-warning font-black rounded-lg border border-warning/20 hover:bg-warning/20 transition-all text-[10px] uppercase tracking-widest"
            >
              <Star className="h-4 w-4 fill-warning" />
              Leave Feedback
            </button>
            <button 
              disabled={completedLessons.length < lessons.length}
              onClick={() => navigate(ROUTES.STUDENT_CERTIFICATES)}
              className={cn(
                "hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-[10px] font-black uppercase tracking-widest",
                completedLessons.length >= lessons.length && lessons.length > 0
                  ? "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100" 
                  : "bg-slate-50 text-slate-400 border-slate-100 opacity-50 cursor-not-allowed"
              )}
            >
              <Award className="h-4 w-4" />
              {completedLessons.length >= lessons.length && lessons.length > 0 ? 'Claim Certificate' : 'Earn Certificate'}
            </button>
          </div>
        </header>

        {/* Viewer */}
        <div className="flex-grow overflow-y-auto p-6 lg:p-10">
          <div className="max-w-5xl mx-auto">
            {activeLesson && (
              <LessonViewer 
                lesson={activeLesson} 
                onComplete={handleLessonComplete}
                isCompleted={completedLessons.includes(activeLesson?.id)}
              />
            )}

            {activeQuiz && (
              <QuizAttempt 
                quizId={activeQuiz.id} 
                onComplete={(score) => {
                  setActiveQuiz(null);
                  setActiveLesson(lessons[0]); // Go back to first lesson or something
                }}
                onCancel={() => setActiveQuiz(null)}
              />
            )}

            {activeAssignment && (
              <AssignmentSubmissionForm 
                assignmentId={activeAssignment.id}
                courseId={courseId!}
                onSuccess={() => setActiveAssignment(null)}
                onCancel={() => setActiveAssignment(null)}
              />
            )}

            {showFeedback && (
              <CourseFeedback 
                courseId={courseId!}
                teacherId={course?.teacherId}
                onSuccess={() => setShowFeedback(false)}
                onCancel={() => setShowFeedback(false)}
              />
            )}

            {!activeLesson && !activeQuiz && !activeAssignment && !showFeedback && (
              <div className="h-full flex flex-col items-center justify-center text-center p-12">
                <div className="h-20 w-20 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-300 mb-6">
                  <BookOpen className="h-10 w-10" />
                </div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Select a lesson to start learning</h3>
                <p className="text-slate-500 mt-2 max-w-md">Choose from the sidebar to begin your journey through this course.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoursePlayer;
