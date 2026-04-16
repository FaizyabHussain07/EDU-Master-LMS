import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from './firebase';
import { userService } from './user.service';

/**
 * @purpose Authentication service layer
 * @author EduMaster Architect
 */
export const authService = {
  /**
   * Register a new user and create their Firestore profile
   */
  async registerUser(name, email, password) {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      const defaultAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80';
      
      await userService.createUserProfile(user.uid, {
        name,
        email,
        role: 'student',
        status: 'active',
        profileImageUrl: defaultAvatar,
      });
      return user;
    } catch (error) {
      console.error('Auth Service Register Error:', error);
      throw error;
    }
  },

  /**
   * Login user
   */
  async loginUser(email, password) {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const profile = await userService.getUserById(user.uid);
      return { ...user, ...profile };
    } catch (error) {
      console.error('Auth Service Login Error:', error);
      throw error;
    }
  },

  /**
   * Logout user
   */
  async logoutUser() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Auth Service Logout Error:', error);
      throw error;
    }
  },

  /**
   * Reset password
   */
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Auth Service Reset Password Error:', error);
      throw error;
    }
  },

  /**
   * Auth state change listener
   */
  onAuthChange(callback) {
    return onAuthStateChanged(auth, callback);
  }
};
