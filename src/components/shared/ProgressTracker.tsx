import React from 'react';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { useRealtimeProgress } from '../../hooks/useRealtime';
import { cn } from '../../lib/utils';

interface ProgressTrackerProps {
  courseId: string;
  userId: string;
  totalLessons: number;
}

/**
 * @purpose Real-time progress tracking component
 * @author EduMaster Architect
 */
export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ courseId, userId, totalLessons }) => {
  const { progressData, isLoading } = useRealtimeProgress(userId, courseId);

  if (isLoading) return <div className="animate-pulse h-20 bg-slate-100 rounded-xl"></div>;

  const progress = progressData?.progress || 0;
  const completedCount = Object.keys(progressData?.completedLessons || {}).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Your Progress</h4>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
            {completedCount} of {totalLessons} Lessons Completed
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black text-accent">{progress}%</span>
        </div>
      </div>

      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
        <div 
          className="h-full bg-accent rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(59,130,246,0.5)]"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="flex items-center gap-4 pt-2">
        <div className="flex items-center gap-1.5">
          <CheckCircle className="h-3.5 w-3.5 text-success" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Real-time Sync</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Last Active: Just now</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;
