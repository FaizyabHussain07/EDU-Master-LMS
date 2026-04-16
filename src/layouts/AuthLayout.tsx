import React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * @purpose Layout for authentication pages
 * @author EduMaster Architect
 */
export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-12">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
