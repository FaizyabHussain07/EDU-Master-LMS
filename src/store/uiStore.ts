import { create } from 'zustand';

/**
 * @purpose UI state management
 * @author EduMaster Architect
 */
interface UIState {
  isSidebarOpen: boolean;
  activeModal: string | null;
  toasts: any[];
  toggleSidebar: () => void;
  openModal: (name: string) => void;
  closeModal: () => void;
  addToast: (toast: { type: 'success' | 'error' | 'info'; message: string }) => void;
  removeToast: (id: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeModal: null,
  toasts: [],

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  
  openModal: (name) => set({ activeModal: name }),
  
  closeModal: () => set({ activeModal: null }),
  
  addToast: ({ type, message }) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now(), type, message }]
  })),
  
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter(t => t.id !== id)
  }))
}));
