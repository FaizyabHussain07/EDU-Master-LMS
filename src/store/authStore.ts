import { create } from 'zustand';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';

/**
 * @purpose Auth state management
 * @author EduMaster Architect
 */
interface AuthState {
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: any) => void;
  clearUser: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  initAuth: () => () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false, error: null }),
  
  clearUser: () => set({ user: null, isAuthenticated: false, isLoading: false, error: null }),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error, isLoading: false }),

  /**
   * Initialize auth state and fetch profile
   */
  initAuth: () => {
    set({ isLoading: true });
    return authService.onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await userService.getUserById(firebaseUser.uid);
          set({ 
            user: { ...firebaseUser, ...profile }, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ error: error.message, isLoading: false });
        }
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    });
  }
}));
