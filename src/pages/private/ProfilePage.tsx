import React from 'react';
import { User, Mail, Shield, Calendar, Camera, Settings } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatDate';

/**
 * @purpose User profile management page
 * @author EduMaster Architect
 */
export const ProfilePage = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Profile Settings</h1>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
          <Settings className="h-4 w-4" />
          Edit Profile
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-center space-y-4">
            <div className="relative inline-block">
              <div className="h-32 w-32 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                {user?.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-16 w-16 text-blue-600" />
                )}
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full border-4 border-white shadow-lg hover:bg-blue-700 transition-all">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mt-1">{user?.role}</p>
            </div>
            <div className="pt-4 border-t border-gray-50">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-600 text-xs font-bold uppercase tracking-wider">
                {user?.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* Details Area */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <User className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Full Name</span>
                </div>
                <p className="font-bold text-gray-900">{user?.name}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <Mail className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Email Address</span>
                </div>
                <p className="font-bold text-gray-900">{user?.email}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <Shield className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Account Role</span>
                </div>
                <p className="font-bold text-gray-900 capitalize">{user?.role}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Joined Date</span>
                </div>
                <p className="font-bold text-gray-900">
                  {user?.createdAt ? formatDate(user.createdAt) : 'N/A'}
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-50 space-y-4">
              <h3 className="font-bold text-gray-900">Security</h3>
              <button className="px-6 py-3 bg-gray-50 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-all border border-gray-200 text-sm">
                Change Password
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
