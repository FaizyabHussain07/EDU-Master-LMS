import { collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';
import { COURSE_STATUS } from '../constants/statusTypes';

/**
 * @purpose Course management service layer
 * @author EduMaster Architect
 */
export const courseService = {
  /**
   * Create a new course (Admin only)
   */
  async createCourse(data) {
    try {
      const coursesRef = collection(db, COLLECTIONS.COURSES);
      const defaultThumbnail = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80';
      
      const docRef = await addDoc(coursesRef, {
        ...data,
        imageUrl: data.imageUrl || defaultThumbnail,
        status: COURSE_STATUS.APPROVED, // Admin creates directly
        enrollmentCount: 0,
        totalLessons: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Course Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get course by ID
   */
  async getCourseById(id) {
    try {
      const docRef = doc(db, COLLECTIONS.COURSES, id);
      const snap = await getDoc(docRef);
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
      console.error('Course Service Get Error:', error);
      throw error;
    }
  },

  /**
   * Get all courses with filters
   */
  async getAllCourses(filters: any = {}) {
    try {
      const coursesRef = collection(db, COLLECTIONS.COURSES);
      let q: any = coursesRef;
      
      if (filters.status) {
        q = query(q, where('status', '==', filters.status));
      }
      if (filters.categoryId) {
        q = query(q, where('categoryId', '==', filters.categoryId));
      }
      if (filters.teacherId) {
        q = query(q, where('teacherId', '==', filters.teacherId));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
    } catch (error) {
      console.error('Course Service Get All Error:', error);
      throw error;
    }
  },

  /**
   * Get only approved courses for students
   */
  async getApprovedCourses() {
    return this.getAllCourses({ status: COURSE_STATUS.APPROVED });
  },

  /**
   * Update course status (Admin only)
   */
  async updateCourseStatus(id: string, status: string) {
    try {
      const docRef = doc(db, COLLECTIONS.COURSES, id);
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Course Service Update Status Error:', error);
      throw error;
    }
  },

  /**
   * Delete course (Admin only)
   */
  async deleteCourse(id: string) {
    try {
      const docRef = doc(db, COLLECTIONS.COURSES, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Course Service Delete Error:', error);
      throw error;
    }
  }
};
