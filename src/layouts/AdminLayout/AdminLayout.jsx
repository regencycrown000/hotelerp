import { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar, { moduleForPath } from './Sidebar';
import { canAccessModule, usePms } from '../../store/pmsStore';
import Header from './Header';
import { useAuthStore } from '../../store/authStore';

export default function AdminLayout() {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();
  usePms('users'); // re-check when privileges change
  const blockedModule = moduleForPath(location.pathname);
  const allowed = canAccessModule(blockedModule);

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
            {allowed ? <Outlet /> : (
              <div className="max-w-md mx-auto mt-16 p-8 bg-white border border-slate-200 rounded-xl text-center">
                <h2 className="text-lg font-bold text-slate-900">No access</h2>
                <p className="text-sm text-slate-500 mt-2">You don't have access to {blockedModule}. Ask an admin to switch it on in In-House Users.</p>
              </div>
            )}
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
