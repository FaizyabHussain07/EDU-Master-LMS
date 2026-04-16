import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { ROUTES } from '../constants/routes';

/**
 * @purpose 404 error page
 * @author EduMaster Architect
 */
export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center space-y-8">
      <div className="relative">
        <h1 className="text-[12rem] font-black text-gray-50 leading-none select-none">404</h1>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="h-24 w-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-blue-200 mb-4">
            <Search className="h-12 w-12" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Page not found</h2>
        </div>
      </div>
      
      <p className="text-gray-500 max-w-md text-lg leading-relaxed">
        Oops! The page you're looking for doesn't exist or has been moved. 
        Let's get you back on track.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link 
          to={ROUTES.HOME}
          className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2"
        >
          <Home className="h-5 w-5" />
          Back to Home
        </Link>
        <button 
          onClick={() => window.history.back()}
          className="px-8 py-4 bg-gray-50 text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-all border border-gray-200 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          Go Back
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
