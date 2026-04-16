import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Clock, 
  BarChart, 
  ArrowRight, 
  Star,
  BookOpen
} from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * @purpose Reusable course card component
 * @author EduMaster Architect
 */
interface CourseCardProps {
  course: any;
  onEnroll?: any;
  isEnrolled?: boolean;
  showActions?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({ 
  course, 
  onEnroll, 
  isEnrolled, 
  showActions = true 
}) => {
  const {
    id,
    title,
    description,
    imageUrl,
    teacherName = 'Expert Instructor',
    price,
    level,
    enrollmentCount = 0,
    totalLessons = 0,
    timeline = 'Self-paced'
  } = course;

  return (
    <div className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-slate-100">
        <img 
          src={imageUrl || `https://picsum.photos/seed/${id}/600/400`} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={cn(
            "badge shadow-sm",
            level === 'beginner' ? "bg-success text-white" :
            level === 'intermediate' ? "bg-accent text-white" :
            "bg-purple-600 text-white"
          )}>
            {level}
          </span>
          {price === 0 && (
            <span className="badge bg-warning text-white shadow-sm">
              Free
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-grow flex flex-col space-y-4">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3 text-slate-300" />
            {timeline}
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3 w-3 text-slate-300" />
            {totalLessons} Lessons
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 line-clamp-2 leading-tight group-hover:text-accent transition-colors">
          {title}
        </h3>

        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed font-medium">
          {description}
        </p>

        <div className="flex items-center gap-3 pt-2">
          <div className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
            <img src={`https://picsum.photos/seed/${teacherName}/50/50`} alt={teacherName} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
          <span className="text-xs font-bold text-slate-600">{teacherName}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Price</span>
          <span className="text-xl font-black text-slate-900">
            {price === 0 ? 'FREE' : `$${price}`}
          </span>
        </div>

        {showActions && (
          <Link 
            to={`/courses/${id}`}
            className={cn(
              "px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 uppercase tracking-wider",
              isEnrolled 
                ? "bg-slate-100 text-slate-600 hover:bg-slate-200" 
                : "bg-accent text-white hover:bg-blue-600 shadow-sm shadow-blue-100"
            )}
          >
            {isEnrolled ? 'Continue' : 'Enroll Now'}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
