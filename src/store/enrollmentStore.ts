import { create } from 'zustand';

/**
 * @purpose Enrollment and progress state management
 * @author EduMaster Architect
 */
interface EnrollmentState {
  enrolledCourses: any[];
  progress: Record<string, any>;
  isLoading: boolean;
  setEnrolledCourses: (courses: any[]) => void;
  updateProgress: (courseId: string, data: any) => void;
  addEnrollment: (enrollment: any) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useEnrollmentStore = create<EnrollmentState>((set) => ({
  enrolledCourses: [],
  progress: {}, // { [courseId]: { progress: 0-100, completedLessons: {} } }
  isLoading: false,

  setEnrolledCourses: (enrolledCourses) => set({ enrolledCourses }),
  
  updateProgress: (courseId, data) => set((state) => ({
    progress: {
      ...state.progress,
      [courseId]: { ...state.progress[courseId], ...data }
    }
  })),
  
  addEnrollment: (enrollment) => set((state) => ({
    enrolledCourses: [enrollment, ...state.enrolledCourses]
  })),

  setLoading: (isLoading) => set({ isLoading })
}));
