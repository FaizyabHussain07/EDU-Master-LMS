import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose User profile service layer
 * @author EduMaster Architect
 */
export const userService = {
  /**
   * Create user profile in Firestore
   */
  async createUserProfile(uid, data) {
    try {
      const userRef = doc(db, COLLECTIONS.USERS, uid);
      await setDoc(userRef, {
        ...data,
        id: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('User Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get user by ID
   */
  async getUserById(uid) {
    try {
      const userRef = doc(db, COLLECTIONS.USERS, uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data();
      }
      return null;
    } catch (error) {
      console.error('User Service Get Error:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   */
  async updateUserProfile(uid, data) {
    try {
      const userRef = doc(db, COLLECTIONS.USERS, uid);
      await updateDoc(userRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('User Service Update Error:', error);
      throw error;
    }
  },

  /**
   * Get all users (Admin only)
   */
  async getAllUsers() {
    try {
      const usersRef = collection(db, COLLECTIONS.USERS);
      const snapshot = await getDocs(usersRef);
      return snapshot.docs.map(doc => doc.data());
    } catch (error) {
      console.error('User Service Get All Error:', error);
      throw error;
    }
  },

  /**
   * Update user status (Admin only)
   */
  async updateUserStatus(uid, status) {
    return this.updateUserProfile(uid, { status });
  },

  /**
   * Update user role (Admin only)
   */
  async updateUserRole(uid, role) {
    return this.updateUserProfile(uid, { role });
  },

  /**
   * Delete user profile (Admin only)
   */
  async deleteUser(uid) {
    try {
      const userRef = doc(db, COLLECTIONS.USERS, uid);
      await deleteDoc(userRef);
    } catch (error) {
      console.error('User Service Delete Error:', error);
      throw error;
    }
  }
};
