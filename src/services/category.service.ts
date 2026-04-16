import { collection, doc, addDoc, getDocs, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../constants/firestoreCollections';

/**
 * @purpose Category management service layer
 * @author EduMaster Architect
 */
export const categoryService = {
  /**
   * Create a new category
   */
  async createCategory(data: { name: string; description?: string; icon?: string }) {
    try {
      const categoriesRef = collection(db, COLLECTIONS.CATEGORIES);
      const docRef = await addDoc(categoriesRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Category Service Create Error:', error);
      throw error;
    }
  },

  /**
   * Get all categories
   */
  async getAllCategories() {
    try {
      const categoriesRef = collection(db, COLLECTIONS.CATEGORIES);
      const snapshot = await getDocs(categoriesRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Category Service Get All Error:', error);
      throw error;
    }
  },

  /**
   * Update category
   */
  async updateCategory(id: string, data: any) {
    try {
      const docRef = doc(db, COLLECTIONS.CATEGORIES, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Category Service Update Error:', error);
      throw error;
    }
  },

  /**
   * Delete category
   */
  async deleteCategory(id: string) {
    try {
      const docRef = doc(db, COLLECTIONS.CATEGORIES, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Category Service Delete Error:', error);
      throw error;
    }
  }
};
