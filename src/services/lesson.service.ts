import { collection, doc, addDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Lesson management service layer
 * @author EduMaster Architect
 */
export const lessonService = {
  /**
   * Create a new lesson (Called after admin approval)
   */
  async createLesson(data: any) {
    try {
      const lessonsRef = collection(db, COLLECTIONS.LESSONS);
      const docRef = await addDoc(lessonsRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Lesson Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get all lessons for a specific course
   */
  async getLessonsByCourse(courseId: string) {
    try {
      const lessonsRef = collection(db, COLLECTIONS.LESSONS);
      const q = query(
        lessonsRef, 
        where('courseId', '==', courseId),
        where('isApproved', '==', true),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Lesson Service Get By Course Error:', error);
      throw error;
    }
  },

  /**
   * Update lesson
   */
  async updateLesson(id: string, data: any) {
    try {
      const docRef = doc(db, COLLECTIONS.LESSONS, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Lesson Service Update Error:', error);
      throw error;
    }
  },

  /**
   * Delete lesson
   */
  async deleteLesson(id: string) {
    try {
      const docRef = doc(db, COLLECTIONS.LESSONS, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Lesson Service Delete Error:', error);
      throw error;
    }
  }
};
