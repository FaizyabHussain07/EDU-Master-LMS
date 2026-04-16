import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './routes/AppRouter';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from './lib/utils';

/**
 * @purpose Root application component
 * @author EduMaster Architect
 */
export const App = () => {
  const { initAuth } = useAuthStore();
  const { toasts, removeToast } = useUIStore();

  useEffect(() => {
    const unsubscribe = initAuth();
    return () => unsubscribe();
  }, [initAuth]);

  return (
    <BrowserRouter>
      <AppRouter />
      
      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div 
            key={toast.id}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border pointer-events-auto animate-in slide-in-from-right-full duration-300",
              toast.type === 'success' ? "bg-green-50 border-green-200 text-green-800" :
              toast.type === 'error' ? "bg-red-50 border-red-200 text-red-800" :
              "bg-blue-50 border-blue-200 text-blue-800"
            )}
          >
            {toast.type === 'success' ? <CheckCircle className="h-5 w-5" /> :
             toast.type === 'error' ? <AlertCircle className="h-5 w-5" /> :
             <Info className="h-5 w-5" />}
            <p className="text-sm font-medium">{toast.message}</p>
            <button 
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-black/5 rounded-lg transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </BrowserRouter>
  );
};

export default App;
