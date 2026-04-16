import { doc, setDoc, getDoc, getDocs, collection, query, where, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';
import { ENROLLMENT_STATUS } from '../constants/statusTypes';
import { progressService } from './progress.service';

/**
 * @purpose Enrollment management service layer
 * @author EduMaster Architect
 */
export const enrollmentService = {
  /**
   * Enroll a student in a course
   */
  async enrollStudent(userId, courseId) {
    try {
      const enrollmentId = `${userId}_${courseId}`;
      const enrollmentRef = doc(db, COLLECTIONS.ENROLLMENTS, enrollmentId);
      
      const snap = await getDoc(enrollmentRef);
      if (snap.exists()) {
        throw new Error('Already enrolled in this course');
      }

      // Fetch course details for denormalization
      const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
      const courseSnap = await getDoc(courseRef);
      const courseData = courseSnap.exists() ? courseSnap.data() : null;

      const enrollmentData = {
        userId,
        courseId,
        teacherId: courseData?.teacherId || null,
        courseTitle: courseData?.title || 'Unknown Course',
        courseThumbnail: courseData?.imageUrl || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
        progress: 0,
        completedLessons: [],
        status: ENROLLMENT_STATUS.ENROLLED,
        enrolledAt: serverTimestamp(),
        completedAt: null,
        certificateId: null,
      };

      // 1. Create Firestore enrollment
      await setDoc(enrollmentRef, enrollmentData);

      // 2. Initialize Real-time Progress in RTDB
      await progressService.initProgress(userId, courseId);

      // 3. Update course enrollment count
      if (courseSnap.exists()) {
        await updateDoc(courseRef, {
          enrollmentCount: (courseSnap.data().enrollmentCount || 0) + 1,
        });
      }

      return { id: enrollmentId, ...enrollmentData };
    } catch (error) {
      console.error('Enrollment Service Enroll Error:', error);
      throw error;
    }
  },

  /**
   * Get enrollments for a user
   */
  async getEnrollmentsByUser(userId: string) {
    try {
      const enrollmentsRef = collection(db, COLLECTIONS.ENROLLMENTS);
      const q = query(enrollmentsRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Enrollment Service Get By User Error:', error);
      throw error;
    }
  },

  /**
   * Get enrollments for a course
   */
  async getEnrollmentsByCourse(courseId: string, teacherId?: string) {
    try {
      const enrollmentsRef = collection(db, COLLECTIONS.ENROLLMENTS);
      let q = query(enrollmentsRef, where('courseId', '==', courseId));
      
      if (teacherId) {
        q = query(q, where('teacherId', '==', teacherId));
      }
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Enrollment Service Get By Course Error:', error);
      throw error;
    }
  },

  /**
   * Alias for getEnrollmentsByUser
   */
  async getStudentEnrollments(userId: string) {
    return this.getEnrollmentsByUser(userId);
  },

  /**
   * Get enrollment by user and course
   */
  async getEnrollment(userId: string, courseId: string) {
    try {
      const enrollmentId = `${userId}_${courseId}`;
      const enrollmentRef = doc(db, COLLECTIONS.ENROLLMENTS, enrollmentId);
      const snap = await getDoc(enrollmentRef);
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (error) {
      console.error('Enrollment Service Get Enrollment Error:', error);
      throw error;
    }
  }
};
