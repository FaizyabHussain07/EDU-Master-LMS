import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  MoreVertical, 
  Shield, 
  UserCheck, 
  UserX, 
  Trash2,
  Mail,
  Calendar,
  Filter
} from 'lucide-react';
import { userService } from '../../services/user.service';
import { useUIStore } from '../../store/uiStore';
import { ROLES } from '../../constants/roles';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';
import CreateUserModal from './CreateUserModal';
import { UserPlus, BarChart3 } from 'lucide-react';
import StudentProgressDetail from '../shared/StudentProgressDetail';

/**
 * @purpose Admin user management page
 * @author EduMaster Architect
 */
export const ManageUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch users' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (uid: string, newRole: string) => {
    try {
      await userService.updateUserRole(uid, newRole);
      addToast({ type: 'success', message: `User role updated to ${newRole}` });
      fetchUsers();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to update role' });
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      await userService.deleteUser(uid);
      addToast({ type: 'success', message: 'User deleted successfully' });
      fetchUsers();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to delete user' });
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (isLoading) return <Loader fullScreen />;

  if (selectedStudentId) {
    return <StudentProgressDetail studentId={selectedStudentId} onClose={() => setSelectedStudentId(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Manage <span className="text-accent">Users</span>
          </h1>
          <p className="text-slate-500 font-medium">View and manage all registered users in the system.</p>
        </div>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200"
        >
          <UserPlus className="h-4 w-4" />
          Create User
        </button>
      </div>

      <CreateUserModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchUsers}
      />

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-accent transition-colors" />
          <input 
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 shadow-sm">
          <Filter className="h-4 w-4 text-slate-400" />
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="py-3 bg-transparent outline-none font-bold text-xs uppercase tracking-widest text-slate-600 cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value={ROLES.ADMIN}>Admins</option>
            <option value={ROLES.TEACHER}>Teachers</option>
            <option value={ROLES.STUDENT}>Students</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
                        <img 
                          src={user.photoURL || `https://picsum.photos/seed/${user.id}/100/100`} 
                          alt={user.name} 
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                      user.role === ROLES.ADMIN ? "bg-purple-50 text-purple-600 border-purple-100" :
                      user.role === ROLES.TEACHER ? "bg-blue-50 text-accent border-blue-100" :
                      "bg-slate-50 text-slate-600 border-slate-100"
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(user.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {user.role === ROLES.STUDENT && (
                        <button 
                          onClick={() => setSelectedStudentId(user.id)}
                          className="p-2 text-slate-400 hover:text-accent transition-colors"
                          title="View Progress"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </button>
                      )}
                      <select 
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="text-[10px] font-black uppercase tracking-widest bg-slate-100 border-none rounded-lg px-2 py-1.5 cursor-pointer hover:bg-slate-200 transition-colors"
                      >
                        <option value={ROLES.STUDENT}>To Student</option>
                        <option value={ROLES.TEACHER}>To Teacher</option>
                        <option value={ROLES.ADMIN}>To Admin</option>
                      </select>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 text-slate-400 hover:text-danger transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-400 mb-4">
                      <Users className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No users found</h3>
                    <p className="text-slate-500">Try adjusting your search or filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
