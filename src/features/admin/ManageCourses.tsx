import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock,
  Eye,
  MoreVertical,
  DollarSign,
  Layers
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { useUIStore } from '../../store/uiStore';
import { COURSE_STATUS } from '../../constants/statusTypes';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';
import { Link } from 'react-router-dom';
import CreateCourseModal from './CreateCourseModal';
import { PlusCircle } from 'lucide-react';

/**
 * @purpose Admin course management page
 * @author EduMaster Architect
 */
export const ManageCourses = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getAllCourses();
      setCourses(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch courses' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await courseService.updateCourseStatus(id, newStatus);
      addToast({ type: 'success', message: `Course status updated to ${newStatus}` });
      fetchCourses();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to update status' });
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;
    
    try {
      await courseService.deleteCourse(id);
      addToast({ type: 'success', message: 'Course deleted successfully' });
      fetchCourses();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to delete course' });
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.teacherName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Manage <span className="text-accent">Courses</span>
          </h1>
          <p className="text-slate-500 font-medium">Review and manage all courses on the platform.</p>
        </div>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-blue-100"
        >
          <PlusCircle className="h-4 w-4" />
          Create New Course
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-accent transition-colors" />
          <input 
            type="text"
            placeholder="Search by title or teacher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 shadow-sm">
          <Filter className="h-4 w-4 text-slate-400" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-3 bg-transparent outline-none font-bold text-xs uppercase tracking-widest text-slate-600 cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value={COURSE_STATUS.APPROVED}>Approved</option>
            <option value={COURSE_STATUS.PENDING}>Pending</option>
            <option value={COURSE_STATUS.DRAFT}>Draft</option>
            <option value={COURSE_STATUS.REJECTED}>Rejected</option>
          </select>
        </div>
      </div>

      {/* Courses Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Course</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Teacher</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Price</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-20 rounded-lg bg-slate-100 overflow-hidden border border-slate-200 shrink-0">
                        <img 
                          src={course.imageUrl || `https://picsum.photos/seed/${course.id}/200/150`} 
                          alt={course.title} 
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="max-w-xs">
                        <p className="text-sm font-bold text-slate-900 line-clamp-1">{course.title}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Layers className="h-3 w-3" />
                            {course.categoryName || 'General'}
                          </div>
                          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Clock className="h-3 w-3" />
                            {formatDate(course.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-600">{course.teacherName || 'Unknown'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                      course.status === COURSE_STATUS.APPROVED ? "bg-success/10 text-success border-success/20" :
                      course.status === COURSE_STATUS.PENDING ? "bg-warning/10 text-warning border-warning/20" :
                      course.status === COURSE_STATUS.REJECTED ? "bg-danger/10 text-danger border-danger/20" :
                      "bg-slate-50 text-slate-600 border-slate-100"
                    )}>
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm font-black text-slate-900">
                      <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                      {course.price === 0 ? 'FREE' : course.price}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link 
                        to={`/courses/${course.id}`}
                        className="p-2 text-slate-400 hover:text-accent transition-colors"
                        title="View Course"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <div className="h-4 w-px bg-slate-100 mx-1"></div>
                      <button 
                        onClick={() => handleStatusChange(course.id, COURSE_STATUS.APPROVED)}
                        className="p-2 text-slate-400 hover:text-success transition-colors"
                        title="Approve"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleStatusChange(course.id, COURSE_STATUS.REJECTED)}
                        className="p-2 text-slate-400 hover:text-danger transition-colors"
                        title="Reject"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-2 text-slate-400 hover:text-danger transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCourses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-400 mb-4">
                      <BookOpen className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No courses found</h3>
                    <p className="text-slate-500">Try adjusting your search or filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Modals */}
      <CreateCourseModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchCourses}
      />
    </div>
  );
};

export default ManageCourses;
