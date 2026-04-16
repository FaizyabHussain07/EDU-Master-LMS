import { collection, doc, addDoc, getDoc, getDocs, query, where, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Certificate management service layer
 * @author EduMaster Architect
 */
export const certificateService = {
  /**
   * Issue a certificate to a student
   */
  async issueCertificate(data: {
    studentId: string;
    studentName: string;
    courseId: string;
    courseTitle: string;
    teacherId: string;
  }) {
    try {
      const certificatesRef = collection(db, COLLECTIONS.CERTIFICATES);
      const serialNumber = `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      
      const docRef = await addDoc(certificatesRef, {
        ...data,
        serialNumber,
        issuedAt: serverTimestamp(),
      });

      return { id: docRef.id, serialNumber };
    } catch (error) {
      console.error('Certificate Service Issue Error:', error);
      throw error;
    }
  },

  /**
   * Get all certificates (Admin only)
   */
  async getAllCertificates() {
    try {
      const certificatesRef = collection(db, COLLECTIONS.CERTIFICATES);
      const snapshot = await getDocs(certificatesRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Certificate Service Get All Error:', error);
      throw error;
    }
  },

  /**
   * Get certificates for a specific student
   */
  async getCertificatesByStudent(studentId: string) {
    try {
      const certificatesRef = collection(db, COLLECTIONS.CERTIFICATES);
      const q = query(certificatesRef, where('studentId', '==', studentId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Certificate Service Get By Student Error:', error);
      throw error;
    }
  },

  /**
   * Revoke/Delete a certificate
   */
  async revokeCertificate(id: string) {
    try {
      const docRef = doc(db, COLLECTIONS.CERTIFICATES, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Certificate Service Revoke Error:', error);
      throw error;
    }
  }
};
