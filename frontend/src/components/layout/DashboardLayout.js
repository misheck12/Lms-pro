import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-muted/40 font-sans">
      <Sidebar />
      
      <div className="md:pl-64 flex flex-col min-h-screen">
        <Topbar />
        
        <main className="flex-1 p-6 md:p-8 space-y-6">
            <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
