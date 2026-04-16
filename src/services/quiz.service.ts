import { collection, doc, addDoc, getDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { ref, set, get } from 'firebase/database';
import { db, rtdb } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Quiz management service layer
 * @author EduMaster Architect
 */
export const quizService = {
  /**
   * Create a new quiz (After approval)
   */
  async createQuiz(data: any) {
    try {
      const quizzesRef = collection(db, COLLECTIONS.QUIZZES);
      const docRef = await addDoc(quizzesRef, {
        ...data,
        createdAt: serverTimestamp(),
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Quiz Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get quiz by ID
   */
  async getQuizById(id: string) {
    try {
      const docRef = doc(db, COLLECTIONS.QUIZZES, id);
      const snap = await getDoc(docRef);
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
      console.error('Quiz Service Get Error:', error);
      throw error;
    }
  },

  /**
   * Get all quizzes for a course
   */
  async getQuizzesByCourse(courseId: string) {
    try {
      const quizzesRef = collection(db, COLLECTIONS.QUIZZES);
      const q = query(quizzesRef, where('courseId', '==', courseId), where('isApproved', '==', true));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Quiz Service Get By Course Error:', error);
      throw error;
    }
  },

  /**
   * Save quiz attempt in Realtime DB
   */
  async saveQuizAttempt(quizId: string, userId: string, answers: any, score: number, status: 'in_progress' | 'submitted') {
    const attemptRef = ref(rtdb, `quizAttempts/${quizId}_${userId}`);
    await set(attemptRef, {
      userId,
      quizId,
      answers,
      score,
      status,
      updatedAt: Date.now(),
      submittedAt: status === 'submitted' ? Date.now() : null
    });
  },

  /**
   * Get quiz result from Realtime DB
   */
  async getQuizResult(quizId: string, userId: string) {
    const attemptRef = ref(rtdb, `quizAttempts/${quizId}_${userId}`);
    const snapshot = await get(attemptRef);
    return snapshot.val();
  }
};
