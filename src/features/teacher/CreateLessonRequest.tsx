import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Upload, 
  CheckCircle, 
  Plus, 
  FileText, 
  Video,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { approvalService } from '../../services/approval.service';
import { useCloudinaryUpload } from '../../hooks/useCloudinaryUpload';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

/**
 * @purpose Teacher lesson creation request form
 * @author EduMaster Architect
 */
export const CreateLessonRequest = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const { upload, isUploading } = useCloudinaryUpload();

  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    type: 'video',
    order: 1,
    isFree: false,
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const data = await courseService.getAllCourses({ teacherId: user?.uid });
        setCourses(data);
        if (data.length > 0) setFormData(prev => ({ ...prev, courseId: data[0].id }));
      } catch (error) {
        addToast({ type: 'error', message: 'Failed to fetch your courses' });
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.uid) fetchMyCourses();
  }, [user?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.courseId || !formData.title || !file) {
      addToast({ type: 'error', message: 'Please fill all required fields' });
      return;
    }

    try {
      // 1. Upload to Cloudinary
      const folder = formData.type === 'video' ? 'lms/lessons/videos' : 'lms/lessons/pdfs';
      const uploadResult = await upload(file, folder);

      // 2. Create approval request
      await approvalService.createTeacherRequest(
        'lesson',
        user!.uid,
        formData.courseId,
        {
          ...formData,
          contentUrl: uploadResult.url,
          duration: uploadResult.duration,
          isApproved: false,
        }
      );

      addToast({ type: 'success', message: 'Lesson request submitted for admin approval' });
      setFormData({ ...formData, title: '' });
      setFile(null);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to submit request' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Create <span className="text-accent">Lesson</span> Request
        </h1>
        <p className="text-slate-500 font-medium">Submit a new lesson for admin review and approval.</p>
      </div>

      <div className="panel p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Course Selection */}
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

            {/* Lesson Order */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lesson Order (Sequence)</label>
              <input 
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Lesson Title */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lesson Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Introduction to React Hooks"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
            />
          </div>

          {/* Lesson Type */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Content Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, type: 'video' })}
                className={cn(
                  "flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all",
                  formData.type === 'video' ? "border-accent bg-accent/5 text-accent" : "border-slate-100 text-slate-400 hover:border-slate-200"
                )}
              >
                <Video className="h-5 w-5" />
                <span className="font-black text-xs uppercase tracking-widest">Video Lesson</span>
              </button>
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, type: 'pdf' })}
                className={cn(
                  "flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all",
                  formData.type === 'pdf' ? "border-accent bg-accent/5 text-accent" : "border-slate-100 text-slate-400 hover:border-slate-200"
                )}
              >
                <FileText className="h-5 w-5" />
                <span className="font-black text-xs uppercase tracking-widest">PDF Document</span>
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Upload Content</label>
            <div className={cn(
              "relative border-2 border-dashed rounded-2xl p-12 text-center transition-all",
              file ? "border-success bg-success/5" : "border-slate-200 hover:border-accent/50"
            )}>
              <input 
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept={formData.type === 'video' ? 'video/*' : 'application/pdf'}
              />
              <div className="space-y-4">
                <div className={cn(
                  "inline-flex p-4 rounded-2xl",
                  file ? "bg-success text-white" : "bg-slate-100 text-slate-400"
                )}>
                  <Upload className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {formData.type === 'video' ? 'MP4, WebM (Max 100MB)' : 'PDF Documents (Max 10MB)'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Option */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <input 
              type="checkbox"
              id="isFree"
              checked={formData.isFree}
              onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-accent focus:ring-accent"
            />
            <label htmlFor="isFree" className="text-sm font-bold text-slate-700">
              Allow students to preview this lesson for free
            </label>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            disabled={isUploading}
            className="w-full py-5 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-widest shadow-xl shadow-blue-100 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader className="h-5 w-5 border-white" />
                Uploading to Cloudinary...
              </>
            ) : (
              <>
                <Plus className="h-5 w-5" />
                Submit Lesson Request
              </>
            )}
          </button>
        </form>
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex gap-4">
        <AlertCircle className="h-6 w-6 text-accent shrink-0" />
        <div>
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-1">Approval Process</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your lesson will be reviewed by an administrator. Once approved, it will be automatically added to the course and visible to enrolled students. You will receive a notification upon approval or rejection.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateLessonRequest;
