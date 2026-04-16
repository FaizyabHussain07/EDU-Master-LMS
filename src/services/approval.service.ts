import { collection, addDoc, getDocs, query, where, serverTimestamp, updateDoc, doc, onSnapshot, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';
import { REQUEST_STATUS } from '../constants/statusTypes';
import { lessonService } from './lesson.service';
import { quizService } from './quiz.service';
import { assignmentService } from './assignment.service';

/**
 * @purpose Teacher request approval workflow service
 * @author EduMaster Architect
 */
export const approvalService = {
  /**
   * Create a request for lesson/quiz/assignment approval
   */
  async createTeacherRequest(type, teacherId, courseId, data) {
    try {
      const requestsRef = collection(db, COLLECTIONS.TEACHER_REQUESTS);
      const docRef = await addDoc(requestsRef, {
        type,
        teacherId,
        courseId,
        data,
        status: REQUEST_STATUS.PENDING,
        adminNote: null,
        createdAt: serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null,
      });
      return { id: docRef.id };
    } catch (error) {
      console.error('Approval Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Approve a teacher request
   */
  async approveRequest(requestId, adminId, adminNote = '') {
    try {
      const requestRef = doc(db, COLLECTIONS.TEACHER_REQUESTS, requestId);
      const requestSnap = await getDoc(requestRef);
      
      if (!requestSnap.exists()) throw new Error('Request not found');
      
      const requestData = requestSnap.data();
      
      // 1. Update request status
      await updateDoc(requestRef, {
        status: REQUEST_STATUS.APPROVED,
        adminNote,
        reviewedAt: serverTimestamp(),
        reviewedBy: adminId,
      });

      // 2. Create the actual entity based on type
      if (requestData.type === 'lesson') {
        await lessonService.createLesson({
          ...requestData.data,
          isApproved: true,
        });
      } else if (requestData.type === 'quiz') {
        await quizService.createQuiz({
          ...requestData.data,
          isApproved: true,
        });
      } else if (requestData.type === 'assignment') {
        await assignmentService.createAssignment({
          ...requestData.data,
          isApproved: true,
        });
      }

      return true;
    } catch (error) {
      console.error('Approval Service Approve Error:', error);
      throw error;
    }
  },

  /**
   * Subscribe to request status for real-time notifications
   */
  subscribeToRequestStatus(requestId, callback) {
    const requestRef = doc(db, COLLECTIONS.TEACHER_REQUESTS, requestId);
    return onSnapshot(requestRef, (doc) => {
      if (doc.exists()) {
        callback(doc.data());
      }
    });
  },

  /**
   * Get all pending requests (Admin only)
   */
  async getPendingRequests() {
    try {
      const requestsRef = collection(db, COLLECTIONS.TEACHER_REQUESTS);
      const q = query(requestsRef, where('status', '==', REQUEST_STATUS.PENDING));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Approval Service Get Pending Error:', error);
      throw error;
    }
  },

  /**
   * Reject a teacher request
   */
  async rejectRequest(requestId, adminId, adminNote = '') {
    try {
      const requestRef = doc(db, COLLECTIONS.TEACHER_REQUESTS, requestId);
      await updateDoc(requestRef, {
        status: REQUEST_STATUS.REJECTED,
        adminNote,
        reviewedAt: serverTimestamp(),
        reviewedBy: adminId,
      });
      return true;
    } catch (error) {
      console.error('Approval Service Reject Error:', error);
      throw error;
    }
  }
};
