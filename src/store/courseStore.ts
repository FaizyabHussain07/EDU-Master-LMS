import { create } from 'zustand';

/**
 * @purpose Course state management
 * @author EduMaster Architect
 */
interface CourseState {
  courses: any[];
  activeCourse: any | null;
  categories: any[];
  isLoading: boolean;
  setCourses: (courses: any[]) => void;
  setActiveCourse: (course: any) => void;
  setCategories: (categories: any[]) => void;
  addCourse: (course: any) => void;
  updateCourse: (id: string, data: any) => void;
  removeCourse: (id: string) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useCourseStore = create<CourseState>((set) => ({
  courses: [],
  activeCourse: null,
  categories: [],
  isLoading: false,

  setCourses: (courses) => set({ courses }),
  setActiveCourse: (activeCourse) => set({ activeCourse }),
  setCategories: (categories) => set({ categories }),
  
  addCourse: (course) => set((state) => ({ 
    courses: [course, ...state.courses] 
  })),
  
  updateCourse: (id, data) => set((state) => ({
    courses: state.courses.map(c => c.id === id ? { ...c, ...data } : c),
    activeCourse: state.activeCourse?.id === id ? { ...state.activeCourse, ...data } : state.activeCourse
  })),
  
  removeCourse: (id) => set((state) => ({
    courses: state.courses.filter(c => c.id !== id)
  })),

  setLoading: (isLoading) => set({ isLoading })
}));
