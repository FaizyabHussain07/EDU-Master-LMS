import { collection, doc, addDoc, getDoc, getDocs, query, where, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Assignment management service layer
 * @author EduMaster Architect
 */
export const assignmentService = {
  /**
   * Create a new assignment (After approval)
   */
  async createAssignment(data: any) {
    try {
      const assignmentsRef = collection(db, COLLECTIONS.ASSIGNMENTS);
      const docRef = await addDoc(assignmentsRef, {
        ...data,
        createdAt: serverTimestamp(),
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Assignment Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get assignments for a course
   */
  async getAssignmentsByCourse(courseId: string) {
    try {
      const assignmentsRef = collection(db, COLLECTIONS.ASSIGNMENTS);
      const q = query(assignmentsRef, where('courseId', '==', courseId), where('isApproved', '==', true));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Assignment Service Get By Course Error:', error);
      throw error;
    }
  },

  /**
   * Submit an assignment
   */
  async submitAssignment(assignmentId: string, studentId: string, courseId: string, fileUrl: string, notes: string) {
    try {
      const submissionsRef = collection(db, COLLECTIONS.SUBMISSIONS);
      const docRef = await addDoc(submissionsRef, {
        assignmentId,
        studentId,
        courseId,
        fileUrl,
        notes,
        status: 'submitted',
        score: null,
        feedback: null,
        submittedAt: serverTimestamp(),
      });
      return { id: docRef.id };
    } catch (error) {
      console.error('Assignment Service Submit Error:', error);
      throw error;
    }
  },

  /**
   * Get submissions for a teacher to review
   */
  async getSubmissionsByAssignment(assignmentId: string) {
    try {
      const submissionsRef = collection(db, COLLECTIONS.SUBMISSIONS);
      const q = query(submissionsRef, where('assignmentId', '==', assignmentId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Assignment Service Get Submissions Error:', error);
      throw error;
    }
  },

  /**
   * Grade a submission
   */
  async gradeSubmission(submissionId: string, score: number, feedback: string, teacherId: string) {
    try {
      const docRef = doc(db, COLLECTIONS.SUBMISSIONS, submissionId);
      await updateDoc(docRef, {
        score,
        feedback,
        status: 'graded',
        gradedAt: serverTimestamp(),
        gradedBy: teacherId,
      });
    } catch (error) {
      console.error('Assignment Service Grade Error:', error);
      throw error;
    }
  }
};
