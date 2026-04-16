import React, { useState } from 'react';
import { X, User, Mail, UserPlus } from 'lucide-react';
import { userService } from '../../services/user.service';
import { useUIStore } from '../../store/uiStore';
import { ROLES } from '../../constants/roles';
import { cn } from '../../lib/utils';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * @purpose Modal for Admin to create a new user profile
 * @author EduMaster Architect
 */
const CreateUserModal: React.FC<CreateUserModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: ROLES.STUDENT,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useUIStore();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      addToast({ type: 'error', message: 'Please fill all fields.' });
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create user in Firebase Auth via backend API
      const response = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          displayName: formData.name,
          role: formData.role,
          password: 'TempPass123!', // You could add a password field to the form
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create auth user');
      }

      const { uid } = await response.json();

      // 2. Create Firestore profile
      await userService.createUserProfile(uid, {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: 'active',
        photoURL: null,
      });

      addToast({ type: 'success', message: 'User created successfully. Temporary password: TempPass123!' });
      onSuccess();
      onClose();
    } catch (error: any) {
      addToast({ type: 'error', message: error.message || 'Failed to create user' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
              <UserPlus className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Create <span className="text-accent">User</span></h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">User Role</label>
            <div className="grid grid-cols-3 gap-2">
              {[ROLES.STUDENT, ROLES.TEACHER, ROLES.ADMIN].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setFormData({ ...formData, role })}
                  className={cn(
                    "py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                    formData.role === role 
                      ? "bg-accent text-white border-accent shadow-lg shadow-blue-100" 
                      : "bg-white text-slate-500 border-slate-200 hover:border-accent/30"
                  )}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create User Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUserModal;
