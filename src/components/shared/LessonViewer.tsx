import React from 'react';
import { FileText, Video, ExternalLink, Download, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface LessonViewerProps {
  lesson: any;
  onComplete: () => void;
  isCompleted: boolean;
}

/**
 * @purpose Renders lesson content (Video/PDF)
 * @author EduMaster Architect
 */
export const LessonViewer: React.FC<LessonViewerProps> = ({ lesson, onComplete, isCompleted }) => {
  if (!lesson) {
    return (
      <div className="panel h-[500px] flex flex-col items-center justify-center text-center p-8">
        <div className="h-16 w-16 rounded-2xl bg-slate-50 text-slate-300 flex items-center justify-center mb-4">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Select a Lesson</h3>
        <p className="text-slate-500 max-w-xs mx-auto mt-2">Pick a lesson from the sidebar to start learning.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Content Area */}
      <div className="panel overflow-hidden bg-black aspect-video relative group">
        {lesson.type === 'video' ? (
          <video 
            key={lesson.contentUrl}
            src={lesson.contentUrl} 
            controls 
            className="w-full h-full"
            onEnded={onComplete}
          />
        ) : (
          <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-12 text-center">
            <div className="h-20 w-20 rounded-3xl bg-white/10 text-white flex items-center justify-center mb-6 border border-white/10 shadow-2xl">
              <FileText className="h-10 w-10" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-4">{lesson.title}</h3>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">This lesson is a PDF document. You can view it in a new tab or download it for offline study.</p>
            <div className="flex items-center gap-4">
              <a 
                href={lesson.contentUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 font-black rounded-xl hover:bg-slate-100 transition-all text-xs uppercase tracking-widest"
              >
                <ExternalLink className="h-4 w-4" />
                Open Document
              </a>
              <button 
                onClick={onComplete}
                className={cn(
                  "px-6 py-3 font-black rounded-xl transition-all text-xs uppercase tracking-widest",
                  isCompleted ? "bg-success text-white" : "bg-accent text-white hover:bg-blue-600"
                )}
              >
                {isCompleted ? 'Completed' : 'Mark as Complete'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="panel p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-accent uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                Lesson {lesson.order}
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-300"></span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest capitalize">
                {lesson.type} Content
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{lesson.title}</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={onComplete}
              className={cn(
                "flex items-center gap-2 px-6 py-3 font-black rounded-xl transition-all text-xs uppercase tracking-widest shadow-lg",
                isCompleted 
                  ? "bg-success/10 text-success border-2 border-success/20 shadow-success/5" 
                  : "bg-accent text-white hover:bg-blue-600 shadow-blue-100"
              )}
            >
              {isCompleted ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Completed
                </>
              ) : (
                'Mark Lesson Complete'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckCircle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

export default LessonViewer;
