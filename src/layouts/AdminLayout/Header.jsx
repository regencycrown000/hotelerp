import { Menu, Bell, User, Search, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { HotelSwitcher, RateWidget, ServicesWidget, SyncStatus, WhatsAppWidget } from './HeaderWidgets';

export default function Header({ toggleSidebar, toggleMobileMenu }) {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-6 shrink-0 z-20">
      <div className="flex items-center flex-1">
        <button onClick={toggleMobileMenu} className="md:hidden p-2 -ml-2 text-slate-500 hover:text-brand-600 rounded-md">
          <Menu className="h-6 w-6" />
        </button>
        <button onClick={toggleSidebar} className="hidden md:block p-2 -ml-2 text-slate-500 hover:text-brand-600 rounded-md">
          <Menu className="h-5 w-5" />
        </button>
        
        {/* Global Search */}
        <div className="hidden sm:flex ml-4 flex-1 max-w-md relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 sm:text-sm transition-colors"
            placeholder="Search guests, rooms, reservations..."
          />
        </div>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        <div className="flex items-center gap-2">
          <HotelSwitcher />
          <div className="hidden md:flex items-center gap-2">
            <SyncStatus />
            <RateWidget />
            <WhatsAppWidget />
            <ServicesWidget />
          </div>
        </div>
        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-brand-600 transition-colors rounded-full hover:bg-slate-50">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>
        
        {/* User Menu */}
        <div className="relative border-l border-slate-200 pl-4">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-3 focus:outline-none"
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-700 leading-none">{user?.name || 'Admin User'}</p>
              <p className="text-xs text-slate-500 mt-1">{user?.role || 'Super Administrator'}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold border border-brand-200">
              {user?.name ? user.name.charAt(0) : 'A'}
            </div>
          </button>

          {/* Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 focus:outline-none border border-slate-100">
              <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
                <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <a href="#profile" className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <User className="mr-3 h-4 w-4 text-slate-400" /> My Profile
              </a>
              <a href="#settings" className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <SettingsIcon className="mr-3 h-4 w-4 text-slate-400" /> Settings
              </a>
              <div className="border-t border-slate-100 my-1"></div>
              <button 
                onClick={logout}
                className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="mr-3 h-4 w-4 text-red-500" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
