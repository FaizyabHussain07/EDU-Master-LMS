import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  AlertCircle,
  HelpCircle,
  Clock,
  Target
} from 'lucide-react';
import { courseService } from '../../services/course.service';
import { approvalService } from '../../services/approval.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

/**
 * @purpose Teacher quiz creation request form
 * @author EduMaster Architect
 */
export const CreateQuizRequest = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    passingScore: 70,
    timeLimit: 30,
    questions: [
      { id: '1', text: '', options: ['', '', '', ''], correctAnswerIndex: 0, points: 10 }
    ]
  });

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

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        { id: Date.now().toString(), text: '', options: ['', '', '', ''], correctAnswerIndex: 0, points: 10 }
      ]
    });
  };

  const removeQuestion = (id: string) => {
    if (formData.questions.length === 1) return;
    setFormData({
      ...formData,
      questions: formData.questions.filter(q => q.id !== id)
    });
  };

  const updateQuestion = (id: string, field: string, value: any) => {
    setFormData({
      ...formData,
      questions: formData.questions.map(q => q.id === id ? { ...q, [field]: value } : q)
    });
  };

  const updateOption = (qId: string, optIndex: number, value: string) => {
    setFormData({
      ...formData,
      questions: formData.questions.map(q => {
        if (q.id === qId) {
          const newOptions = [...q.options];
          newOptions[optIndex] = value;
          return { ...q, options: newOptions };
        }
        return q;
      })
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || formData.questions.some(q => !q.text)) {
      addToast({ type: 'error', message: 'Please fill all question fields' });
      return;
    }

    try {
      await approvalService.createTeacherRequest(
        'quiz',
        user!.uid,
        formData.courseId,
        { ...formData, isApproved: false }
      );
      addToast({ type: 'success', message: 'Quiz request submitted' });
      setFormData({ ...formData, title: '', questions: [{ id: '1', text: '', options: ['', '', '', ''], correctAnswerIndex: 0, points: 10 }] });
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to submit quiz' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Create <span className="text-accent">Quiz</span> Request
        </h1>
        <p className="text-slate-500 font-medium">Design a quiz to test your students' knowledge.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Settings Panel */}
        <div className="panel p-8 space-y-8">
          <div className="grid md:grid-cols-3 gap-6">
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
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Passing Score (%)</label>
              <div className="relative">
                <Target className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input 
                  type="number"
                  value={formData.passingScore}
                  onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Time Limit (Mins)</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input 
                  type="number"
                  value={formData.timeLimit}
                  onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quiz Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Module 1: Final Assessment"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-bold text-slate-900"
            />
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {formData.questions.map((q, index) => (
            <div key={q.id} className="panel p-8 space-y-6 relative group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-accent text-white flex items-center justify-center font-black text-xs">
                    {index + 1}
                  </div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Question {index + 1}</h3>
                </div>
                <button 
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  className="p-2 text-slate-300 hover:text-danger hover:bg-danger/5 rounded-lg transition-all"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Question Text</label>
                <textarea 
                  value={q.text}
                  onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                  placeholder="Enter your question here..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium text-sm min-h-[80px]"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {q.options.map((opt, optIndex) => (
                  <div key={optIndex} className="relative group/opt">
                    <div className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer",
                      q.correctAnswerIndex === optIndex ? "bg-success border-success text-white" : "border-slate-200 bg-white text-transparent group-hover/opt:border-accent"
                    )}
                    onClick={() => updateQuestion(q.id, 'correctAnswerIndex', optIndex)}
                    >
                      <CheckSquare className="h-3 w-3" />
                    </div>
                    <input 
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(q.id, optIndex, e.target.value)}
                      placeholder={`Option ${optIndex + 1}`}
                      className={cn(
                        "w-full pl-14 pr-4 py-4 bg-white border rounded-xl outline-none transition-all font-bold text-sm",
                        q.correctAnswerIndex === optIndex ? "border-success ring-4 ring-success/5" : "border-slate-200 focus:border-accent"
                      )}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col md:flex-row gap-4">
          <button 
            type="button"
            onClick={addQuestion}
            className="flex-grow py-4 bg-white border-2 border-slate-100 text-slate-600 font-black rounded-2xl hover:border-accent hover:text-accent transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"
          >
            <Plus className="h-4 w-4" />
            Add Another Question
          </button>
          <button 
            type="submit"
            className="flex-grow py-4 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest shadow-xl shadow-blue-100"
          >
            <Plus className="h-4 w-4" />
            Submit Quiz Request
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuizRequest;
