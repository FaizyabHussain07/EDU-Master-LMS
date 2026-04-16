import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Play, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  FileText, 
  Download,
  ArrowLeft,
  X
} from 'lucide-react';
import { lessonService } from '../../services/lesson.service';
import { progressService } from '../../services/progress.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

/**
 * @purpose Interactive course player for students
 * @author EduMaster Architect
 */
export const CoursePlayer = () => {
  const { courseId } = useParams();
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const lessonData = await lessonService.getLessonsByCourse(courseId);
        setLessons(lessonData);
        if (lessonData.length > 0) {
          setActiveLesson(lessonData[0]);
        }

        // Subscribe to real-time progress
        const unsubscribe = progressService.subscribeToProgress(user.uid, courseId, (data) => {
          setProgress(data);
        });

        return () => unsubscribe();
      } catch (error) {
        console.error('Failed to fetch player data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [courseId, user.uid]);

  const handleMarkComplete = async () => {
    try {
      await progressService.markLessonComplete(user.uid, courseId, activeLesson.id, lessons.length);
      addToast({ type: 'success', message: 'Lesson marked as complete!' });
      
      // Move to next lesson automatically
      const currentIndex = lessons.findIndex(l => l.id === activeLesson.id);
      if (currentIndex < lessons.length - 1) {
        setActiveLesson(lessons[currentIndex + 1]);
      }
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to update progress' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="fixed inset-0 bg-white flex flex-col z-[60]">
      {/* Player Header */}
      <header className="h-16 bg-gray-900 text-white px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-8 w-px bg-gray-800"></div>
          <h1 className="font-bold text-sm sm:text-base truncate max-w-[200px] sm:max-w-md">
            {activeLesson?.title || 'Loading Lesson...'}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Your Progress</p>
            <p className="text-xs font-bold text-blue-400">{progress?.progress || 0}% Complete</p>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex-grow flex overflow-hidden">
        {/* Main Content Area */}
        <main className="flex-grow flex flex-col bg-black relative overflow-y-auto">
          <div className="flex-grow flex items-center justify-center p-4 sm:p-8">
            {activeLesson?.type === 'video' ? (
              <div className="w-full max-w-5xl aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-2xl relative group">
                <img 
                  src={`https://picsum.photos/seed/${activeLesson.id}/1200/800`} 
                  alt="Video Placeholder" 
                  className="w-full h-full object-cover opacity-50"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-2xl cursor-pointer hover:scale-110 transition-transform">
                    <Play className="h-8 w-8 text-blue-600 fill-current ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button className="text-white hover:text-blue-400 transition-colors">
                        <Play className="h-5 w-5 fill-current" />
                      </button>
                      <div className="h-1 w-64 bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-blue-500 rounded-full"></div>
                      </div>
                      <span className="text-xs text-white font-medium">04:20 / 12:45</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-12 min-h-[600px] flex flex-col items-center justify-center text-center space-y-6">
                <div className="h-24 w-24 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center">
                  <FileText className="h-12 w-12" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-gray-900">{activeLesson?.title}</h2>
                  <p className="text-gray-500">This is a PDF resource. You can view it online or download it for offline study.</p>
                </div>
                <div className="flex gap-4">
                  <button className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    View PDF
                  </button>
                  <button className="px-8 py-3 bg-gray-50 text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-all border border-gray-200 flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Download
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="h-20 bg-white border-t px-8 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                <ChevronLeft className="h-5 w-5" />
                Previous
              </button>
              <button className="flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors">
                Next
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <button 
              onClick={handleMarkComplete}
              disabled={progress?.completedLessons?.[activeLesson?.id]}
              className={cn(
                "px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2",
                progress?.completedLessons?.[activeLesson?.id]
                  ? "bg-green-50 text-green-600 cursor-default"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100"
              )}
            >
              {progress?.completedLessons?.[activeLesson?.id] ? (
                <>
                  <CheckCircle className="h-5 w-5" />
                  Completed
                </>
              ) : (
                'Mark as Complete'
              )}
            </button>
          </div>
        </main>

        {/* Sidebar Content List */}
        <aside className={cn(
          "bg-white border-l transition-all duration-300 flex flex-col shrink-0",
          isSidebarOpen ? "w-80" : "w-0 overflow-hidden"
        )}>
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Course Content</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg">
              <X className="h-4 w-4 text-gray-400" />
            </button>
          </div>
          <div className="flex-grow overflow-y-auto">
            {lessons.map((lesson, index) => (
              <div 
                key={lesson.id}
                onClick={() => setActiveLesson(lesson)}
                className={cn(
                  "p-4 border-b border-gray-50 cursor-pointer transition-all flex gap-4",
                  activeLesson?.id === lesson.id ? "bg-blue-50 border-l-4 border-l-blue-600" : "hover:bg-gray-50"
                )}
              >
                <div className={cn(
                  "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                  progress?.completedLessons?.[lesson.id] ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400"
                )}>
                  {progress?.completedLessons?.[lesson.id] ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-[10px] font-bold">{index + 1}</span>
                  )}
                </div>
                <div className="space-y-1">
                  <p className={cn(
                    "text-sm font-bold leading-tight",
                    activeLesson?.id === lesson.id ? "text-blue-600" : "text-gray-900"
                  )}>
                    {lesson.title}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {lesson.type === 'video' ? <Play className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                    <span>{lesson.type} • 12:45</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CoursePlayer;
