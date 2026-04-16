import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Upload, 
  Calendar, 
  AlertCircle,
  Target,
  Info
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { approvalService } from '../../services/approval.service';
import { useCloudinaryUpload } from '../../hooks/useCloudinaryUpload';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

/**
 * @purpose Teacher assignment creation request form
 * @author EduMaster Architect
 */
export const CreateAssignmentRequest = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const { upload, isUploading } = useCloudinaryUpload();

  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    maxScore: 100,
    dueDate: '',
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const data = await courseService.getAllCourses({ teacherId: user?.uid });
        setCourses(data);
        if (data.length > 0) setFormData(prev => ({ ...prev, courseId: data[0].id }));
      } catch (error) {
        addToast({ type: 'error', message: 'Failed to fetch courses' });
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.uid) fetchMyCourses();
  }, [user?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      addToast({ type: 'error', message: 'Please fill required fields' });
      return;
    }

    try {
      let fileUrl = null;
      if (file) {
        const uploadResult = await upload(file, 'lms/assignments/briefs');
        fileUrl = uploadResult.url;
      }

      await approvalService.createTeacherRequest(
        'assignment',
        user!.uid,
        formData.courseId,
        {
          ...formData,
          fileUrl,
          isApproved: false,
        }
      );

      addToast({ type: 'success', message: 'Assignment request submitted' });
      setFormData({ ...formData, title: '', description: '', dueDate: '' });
      setFile(null);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to submit assignment' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Create <span className="text-accent">Assignment</span> Request
        </h1>
        <p className="text-slate-500 font-medium">Submit a practical assignment for your students.</p>
      </div>

      <div className="panel p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Course</label>
              <select 
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
              >
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Score</label>
              <div className="relative">
                <Target className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input 
                  type="number"
                  value={formData.maxScore}
                  onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assignment Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Build a Portfolio Website"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description & Instructions</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide detailed instructions for the assignment..."
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium text-sm min-h-[150px]"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Due Date (Optional)</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input 
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Brief / Resource File (Optional)</label>
              <div className={cn(
                "relative border-2 border-dashed rounded-xl p-4 text-center transition-all",
                file ? "border-success bg-success/5" : "border-slate-100 hover:border-accent/50"
              )}>
                <input 
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex items-center justify-center gap-3">
                  <Upload className={cn("h-5 w-5", file ? "text-success" : "text-slate-400")} />
                  <span className="text-xs font-bold text-slate-600 truncate max-w-[150px]">
                    {file ? file.name : 'Upload PDF Brief'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isUploading}
            className="w-full py-5 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-widest shadow-xl shadow-blue-100 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader className="h-5 w-5 border-white" />
                Uploading Brief...
              </>
            ) : (
              <>
                <Plus className="h-5 w-5" />
                Submit Assignment Request
              </>
            )}
          </button>
        </form>
      </div>

      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex gap-4">
        <Info className="h-6 w-6 text-slate-400 shrink-0" />
        <p className="text-sm text-slate-600 leading-relaxed">
          Assignments allow students to submit their work for your review. You will be able to grade and provide feedback on each submission once the assignment is approved and published.
        </p>
      </div>
    </div>
  );
};

export default CreateAssignmentRequest;
