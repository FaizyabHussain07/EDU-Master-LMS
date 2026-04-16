import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/shared/Sidebar';
import Navbar from '../components/shared/Navbar';
import { useUIStore } from '../store/uiStore';
import { cn } from '../lib/utils';

/**
 * @purpose Layout for private dashboard pages
 * @author EduMaster Architect
 */
export const DashboardLayout = () => {
  const { isSidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-bg-main flex">
      <Sidebar />
      <div className={cn(
        "flex-grow flex flex-col transition-all duration-300",
        isSidebarOpen ? "ml-64" : "ml-20"
      )}>
        <Navbar isDashboard />
        <main className="p-8 flex-grow max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
