import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  User, 
  ExternalLink, 
  Search,
  Filter,
  Star,
  MessageSquare
} from 'lucide-react';
import { assignmentService } from '../../services/assignment.service';
import { courseService } from '../../services/course.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';

/**
 * @purpose Teacher assignment submissions management
 * @author EduMaster Architect
 */
export const TeacherSubmissions = () => {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 1. Get teacher's courses
      const teacherCourses = await courseService.getAllCourses({ teacherId: user.uid });
      setCourses(teacherCourses);

      // 2. Get all submissions for these courses
      // In a real app, we'd query by courseId list, but here we'll fetch all and filter for simplicity
      // or implement a specific service method.
      const allSubmissions: any[] = [];
      for (const course of teacherCourses) {
        const assignments = await assignmentService.getAssignmentsByCourse(course.id);
        for (const assignment of assignments) {
          const subs = await assignmentService.getSubmissionsByAssignment(assignment.id);
          allSubmissions.push(...subs.map((s: any) => ({ ...s, assignmentTitle: (assignment as any).title, courseTitle: (course as any).title })));
        }
      }
      
      setSubmissions(allSubmissions.sort((a, b) => b.submittedAt?.seconds - a.submittedAt?.seconds));
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch submissions' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission || !grade) return;

    setIsGrading(true);
    try {
      await assignmentService.gradeSubmission(
        selectedSubmission.id, 
        Number(grade), 
        feedback, 
        user.uid
      );
      addToast({ type: 'success', message: 'Submission graded successfully' });
      setSelectedSubmission(null);
      setGrade('');
      setFeedback('');
      fetchData();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to grade submission' });
    } finally {
      setIsGrading(false);
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Assignment <span className="text-accent">Submissions</span>
        </h1>
        <p className="text-slate-500 font-medium">Review and grade assignments submitted by your students.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Submissions List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel overflow-hidden">
            <div className="panel-header">
              <h2 className="panel-title">Recent Submissions</h2>
              <div className="badge bg-slate-100 text-slate-600 border-slate-200">{submissions.length} Total</div>
            </div>
            <div className="divide-y divide-slate-50">
              {submissions.map((sub) => (
                <div 
                  key={sub.id} 
                  className={cn(
                    "p-6 transition-all cursor-pointer hover:bg-slate-50/50",
                    selectedSubmission?.id === sub.id ? "bg-slate-50 border-l-4 border-accent" : ""
                  )}
                  onClick={() => setSelectedSubmission(sub)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border shadow-sm",
                        sub.status === 'graded' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-warning/5 text-warning border-warning/10"
                      )}>
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {sub.courseTitle}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-slate-300"></span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {formatDate(sub.submittedAt)}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">
                          {sub.assignmentTitle}
                        </h3>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1.5">
                            <div className="h-5 w-5 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                              <img src={`https://picsum.photos/seed/${sub.studentId}/50/50`} alt="Student" referrerPolicy="no-referrer" />
                            </div>
                            <span className="text-xs font-bold text-slate-600">Student ID: {sub.studentId.substring(0, 8)}...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={cn(
                        "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                        sub.status === 'graded' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-warning/10 text-warning border-warning/20"
                      )}>
                        {sub.status}
                      </span>
                      {sub.score !== null && (
                        <div className="flex items-center gap-1 text-sm font-black text-slate-900">
                          <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                          {sub.score}/100
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {submissions.length === 0 && (
                <div className="p-20 text-center">
                  <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-400 mb-4">
                    <Clock className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">No submissions yet</h3>
                  <p className="text-slate-500">When students submit assignments, they will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Grading Panel */}
        <div className="space-y-6">
          <div className="panel sticky top-24">
            <div className="panel-header">
              <h2 className="panel-title">Grading & Feedback</h2>
            </div>
            {selectedSubmission ? (
              <div className="p-6 space-y-6">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Submission Link</h4>
                  <a 
                    href={selectedSubmission.fileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-accent font-bold hover:underline"
                  >
                    View Submitted File
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  {selectedSubmission.notes && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Student Notes</p>
                      <p className="text-sm text-slate-600 italic">"{selectedSubmission.notes}"</p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleGrade} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Score (0-100)</label>
                    <div className="relative group">
                      <Star className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-warning transition-colors" />
                      <input 
                        type="number"
                        min="0"
                        max="100"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="85"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Feedback</label>
                    <div className="relative group">
                      <MessageSquare className="absolute left-4 top-4 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
                      <textarea 
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Great work! Consider improving..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium min-h-[120px]"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isGrading}
                    className="w-full py-4 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl shadow-blue-100 disabled:opacity-50"
                  >
                    {isGrading ? 'Saving...' : 'Submit Grade'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="inline-flex p-3 rounded-xl bg-slate-50 text-slate-300 mb-3">
                  <FileText className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select a submission to grade</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherSubmissions;
