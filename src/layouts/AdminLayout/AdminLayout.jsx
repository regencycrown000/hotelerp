import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuthStore } from '../../store/authStore';

export default function AdminLayout() {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Lock this layout behind auth
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return (
    <div className="flex h-screen bg-surface-dark overflow-hidden font-sans text-slate-800">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        isMobileOpen={isMobileMenuOpen}
      />
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <Header 
          toggleMobileMenu={() => setMobileMenuOpen(!isMobileMenuOpen)}
          toggleSidebar={() => setSidebarCollapsed(!isSidebarCollapsed)} 
        />
        <main className="flex-1 overflow-y-auto flex flex-col">
          <div className="flex-1 p-4 md:p-6 lg:p-8">
            <Outlet /> 
          </div>
          
          {/* GLOBAL COPYRIGHT FOOTER */}
          <div className="w-full py-4 mt-auto border-t border-slate-200 bg-slate-50 shrink-0">
            <p className="text-center text-xs font-medium text-slate-400 tracking-wide">
              &copy; {new Date().getFullYear()} LUXPMS. Developed and designed by <span className="font-bold text-slate-500">Zaviroq</span>.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
