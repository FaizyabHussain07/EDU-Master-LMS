import React, { useState } from 'react';
import { Star, Send, X, MessageSquare, User } from 'lucide-react';
import { feedbackService } from '../../services/feedback.service';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../lib/utils';

interface CourseFeedbackProps {
  courseId: string;
  teacherId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

/**
 * @purpose Form for students to leave feedback on courses and teachers
 * @author EduMaster Architect
 */
const CourseFeedback: React.FC<CourseFeedbackProps> = ({ courseId, teacherId, onSuccess, onCancel }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);
  
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      addToast({ type: 'error', message: 'Please provide a comment' });
      return;
    }

    setIsSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        courseId,
        studentId: user.uid,
        studentName: user.name || 'Anonymous',
        rating,
        comment,
        teacherId
      });
      addToast({ type: 'success', message: 'Thank you for your feedback!' });
      onSuccess();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to submit feedback' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center">
            <Star className="h-5 w-5 fill-warning" />
          </div>
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Course <span className="text-warning">Feedback</span></h3>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
          <X className="h-5 w-5 text-slate-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Rating Selector */}
        <div className="text-center space-y-4">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">How would you rate this course?</p>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(star)}
                className="p-1 transition-transform active:scale-90"
              >
                <Star 
                  className={cn(
                    "h-10 w-10 transition-all duration-300",
                    (hoveredRating || rating) >= star 
                      ? "fill-warning text-warning scale-110" 
                      : "text-slate-200 fill-transparent"
                  )} 
                />
              </button>
            ))}
          </div>
          <p className="text-sm font-bold text-slate-600">
            {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Very Good' : 'Excellent!'}
          </p>
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Review</label>
          <div className="relative group">
            <MessageSquare className="absolute left-4 top-4 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
            <textarea 
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this course and teacher..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium min-h-[120px]"
            />
          </div>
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
            disabled={isSubmitting}
            className="flex-[2] py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Submitting...' : 'Post Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseFeedback;
