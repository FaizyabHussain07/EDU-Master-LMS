import { useState, useEffect } from 'react';
import { progressService } from '../services/progress.service';

/**
 * @purpose Real-time subscription hook for progress
 * @author EduMaster Architect
 */
export const useRealtimeProgress = (userId: string | undefined, courseId: string | undefined) => {
  const [progressData, setProgressData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId || !courseId) return;

    setIsLoading(true);
    const unsubscribe = progressService.subscribeToProgress(userId, courseId, (data) => {
      setProgressData(data);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [userId, courseId]);

  return { progressData, isLoading };
};
