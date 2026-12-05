import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout({
  activePage,
  onSelectPage,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelect = (pageId) => {
    onSelectPage(pageId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#CBD5E1] p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto bg-[#F8FAFC] rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden flex flex-col min-h-[620px]">
        {/* Top Navigation Bar */}
        <Navbar
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        {/* Sidebar + Main Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row relative">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activePage={activePage} onSelectPage={handleSelect} />
          </div>

          {/* Mobile Drawer Sidebar */}
          {sidebarOpen && (
            <div className="lg:hidden border-b border-slate-200 bg-white">
              <Sidebar activePage={activePage} onSelectPage={handleSelect} />
            </div>
          )}

          {/* Main Content Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
            <div>{children}</div>

            <footer className="mt-8 pt-4 border-t border-slate-200/70 text-center">
              <p className="text-xs text-slate-500">
                © 2026 ZENFLOW. All rights reserved.
              </p>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}