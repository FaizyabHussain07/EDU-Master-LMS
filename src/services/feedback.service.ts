import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Course feedback and reviews service layer
 * @author EduMaster Architect
 */
export const feedbackService = {
  /**
   * Submit feedback for a course
   */
  async submitFeedback(data: {
    courseId: string;
    studentId: string;
    studentName: string;
    rating: number;
    comment: string;
    teacherId: string;
  }) {
    try {
      const feedbackRef = collection(db, COLLECTIONS.FEEDBACK);
      await addDoc(feedbackRef, {
        ...data,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Feedback Service Submit Error:', error);
      throw error;
    }
  },

  /**
   * Get feedback for a specific course
   */
  async getFeedbackByCourse(courseId: string) {
    try {
      const feedbackRef = collection(db, COLLECTIONS.FEEDBACK);
      const q = query(feedbackRef, where('courseId', '==', courseId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Feedback Service Get By Course Error:', error);
      throw error;
    }
  },

  /**
   * Get feedback for a specific teacher
   */
  async getFeedbackByTeacher(teacherId: string) {
    try {
      const feedbackRef = collection(db, COLLECTIONS.FEEDBACK);
      const q = query(feedbackRef, where('teacherId', '==', teacherId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Feedback Service Get By Teacher Error:', error);
      throw error;
    }
  }
};
