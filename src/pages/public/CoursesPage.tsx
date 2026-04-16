import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, Grid, List as ListIcon, X, BookOpen } from 'lucide-react';
import { courseService } from '../../services/course.service';
import { categoryService } from '../../services/category.service';
import CourseCard from '../../components/shared/CourseCard';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

/**
 * @purpose Public courses listing page
 * @author EduMaster Architect
 */
export const CoursesPage = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesData, categoriesData] = await Promise.all([
          courseService.getApprovedCourses(),
          categoryService.getAllCategories()
        ]);
        setCourses(coursesData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-accent text-[10px] font-black uppercase tracking-widest">
            <BookOpen className="h-3 w-3" />
            <span>Learning Library</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight uppercase leading-none">
            Explore <span className="text-accent">Courses</span>
          </h1>
          <p className="text-slate-500 max-w-md font-medium leading-relaxed">
            Discover world-class courses designed to help you master new skills and advance your career.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-1.5 flex shadow-sm">
            <button 
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2.5 rounded-xl transition-all",
                viewMode === 'grid' ? "bg-slate-100 text-accent shadow-inner" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2.5 rounded-xl transition-all",
                viewMode === 'list' ? "bg-slate-100 text-accent shadow-inner" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <ListIcon className="h-5 w-5" />
            </button>
          </div>
          <button className="flex items-center gap-3 px-6 py-3.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black text-slate-700 hover:bg-slate-50 transition-all shadow-sm uppercase tracking-widest">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>
      </div>

      {/* Search & Categories */}
      <div className="space-y-8">
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-400 group-focus-within:text-accent transition-colors" />
          <input 
            type="text"
            placeholder="Search for courses, topics, or instructors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-16 pr-8 py-6 bg-white border border-slate-200 rounded-[32px] focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all text-xl shadow-sm font-medium placeholder:text-slate-300"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => setSelectedCategory('all')}
            className={cn(
              "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border",
              selectedCategory === 'all' 
                ? "bg-accent text-white border-accent shadow-lg shadow-blue-100" 
                : "bg-white text-slate-500 border-slate-200 hover:border-accent hover:text-accent"
            )}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border",
                selectedCategory === cat.id 
                  ? "bg-accent text-white border-accent shadow-lg shadow-blue-100" 
                  : "bg-white text-slate-500 border-slate-200 hover:border-accent hover:text-accent"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-32">
          <Loader />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {filteredCourses.length > 0 ? (
            <motion.div 
              key={selectedCategory + searchQuery + viewMode}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                "grid gap-8",
                viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
              )}
            >
              {filteredCourses.map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-32 panel border-dashed border-2"
            >
              <div className="inline-flex p-6 rounded-3xl bg-slate-50 text-slate-300 mb-6">
                <Search className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">No courses found</h3>
              <p className="text-slate-500 mt-2 max-w-xs mx-auto">Try adjusting your search or filters to find what you're looking for.</p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="mt-8 text-accent text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-2 mx-auto"
              >
                <X className="h-4 w-4" />
                Clear all filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default CoursesPage;
