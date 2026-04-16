import { ref, set, get, onValue, update, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { rtdb } from './firebase';

/**
 * @purpose Real-time progress tracking service (Firebase RTDB)
 * @author EduMaster Architect
 */
export const progressService = {
  /**
   * Initialize progress for a new enrollment
   */
  async initProgress(userId: string, courseId: string) {
    try {
      const progressRef = ref(rtdb, `progress/${userId}_${courseId}`);
      await set(progressRef, {
        userId,
        courseId,
        progress: 0,
        completedLessons: {},
        lastActiveLesson: null,
        lastUpdated: rtdbTimestamp(),
      });
    } catch (error) {
      console.error('Progress Service Init Error:', error);
      // We don't throw here to avoid blocking enrollment if RTDB fails
    }
  },

  /**
   * Mark a lesson as complete
   */
  async markLessonComplete(userId: string, courseId: string, lessonId: string, totalLessons: number) {
    const progressRef = ref(rtdb, `progress/${userId}_${courseId}`);
    
    // Get current progress
    const snapshot = await get(progressRef);
    const data = snapshot.val() || { completedLessons: {} };
    
    const completedLessons = { ...data.completedLessons, [lessonId]: true };
    const completedCount = Object.keys(completedLessons).length;
    const progressPercent = Math.round((completedCount / totalLessons) * 100);

    await update(progressRef, {
      completedLessons,
      progress: progressPercent,
      lastActiveLesson: lessonId,
      lastUpdated: rtdbTimestamp(),
    });

    return progressPercent;
  },

  /**
   * Get current progress
   */
  async getProgress(userId: string, courseId: string) {
    const progressRef = ref(rtdb, `progress/${userId}_${courseId}`);
    const snapshot = await get(progressRef);
    return snapshot.val();
  },

  /**
   * Subscribe to real-time progress updates
   */
  subscribeToProgress(userId: string, courseId: string, callback: (data: any) => void) {
    const progressRef = ref(rtdb, `progress/${userId}_${courseId}`);
    return onValue(progressRef, (snapshot) => {
      callback(snapshot.val());
    });
  },

  /**
   * Track active session (currently watching)
   */
  async trackActiveSession(userId: string, courseId: string, lessonId: string) {
    const sessionRef = ref(rtdb, `activeSessions/${userId}`);
    await set(sessionRef, {
      courseId,
      lessonId,
      lastSeen: rtdbTimestamp(),
    });
  }
};
