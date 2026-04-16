import React, { useState } from 'react';
import { Upload, X, FileText, Send, Link as LinkIcon } from 'lucide-react';
import { assignmentService } from '../../services/assignment.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../lib/utils';
import { useCloudinaryUpload } from '../../hooks/useCloudinaryUpload';

interface AssignmentSubmissionFormProps {
  assignmentId: string;
  courseId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

/**
 * @purpose Form for students to submit assignments
 * @author EduMaster Architect
 */
const AssignmentSubmissionForm: React.FC<AssignmentSubmissionFormProps> = ({ 
  assignmentId, 
  courseId, 
  onSuccess, 
  onCancel 
}) => {
  const [fileUrl, setFileUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const { upload, isUploading, progress } = useCloudinaryUpload();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await upload(file, `lms/submissions/${courseId}`);
      setFileUrl(result.url);
      addToast({ type: 'success', message: 'File uploaded successfully' });
    } catch (error) {
      addToast({ type: 'error', message: 'File upload failed' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      addToast({ type: 'error', message: 'Please upload a file or provide a link' });
      return;
    }

    setIsSubmitting(true);
    try {
      await assignmentService.submitAssignment(
        assignmentId,
        user.uid,
        courseId,
        fileUrl,
        notes
      );
      addToast({ type: 'success', message: 'Assignment submitted successfully' });
      onSuccess();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to submit assignment' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
            <Upload className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Submit <span className="text-accent">Assignment</span></h3>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
          <X className="h-5 w-5 text-slate-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* File Upload Area */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Upload Solution (PDF, DOCX, ZIP)</label>
          {fileUrl ? (
            <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900">File Uploaded</p>
                  <p className="text-[10px] font-medium text-emerald-600 truncate max-w-[200px]">{fileUrl}</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setFileUrl('')}
                className="p-2 hover:bg-emerald-100 rounded-lg text-emerald-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="relative group">
              <input 
                type="file" 
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept=".pdf,.doc,.docx,.zip,.rar"
              />
              <div className={cn(
                "border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center transition-all group-hover:border-accent group-hover:bg-accent/5",
                isUploading ? "opacity-50 pointer-events-none" : ""
              )}>
                <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-400 mb-3 group-hover:text-accent group-hover:bg-accent/10 transition-colors">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">Click to upload or drag and drop</p>
                <p className="text-xs text-slate-500 mt-1">Maximum file size 10MB</p>
                
                {isUploading && (
                  <div className="mt-4 space-y-2">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-[10px] font-black text-accent uppercase tracking-widest">Uploading {progress}%</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Or Link */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest">
            <span className="bg-white px-4 text-slate-400">OR PROVIDE A LINK</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">External Link (GitHub, Drive, etc.)</label>
          <div className="relative group">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
            <input 
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="https://github.com/your-repo"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Additional Notes</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any comments for the teacher..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium min-h-[100px]"
          />
        </div>

        <div className="flex gap-3">
          <button 
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
          >
            Cancel
          </button>
          <button 
            type="submit"
            disabled={isSubmitting || isUploading || !fileUrl}
            className="flex-[2] py-4 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl shadow-blue-100 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignmentSubmissionForm;
