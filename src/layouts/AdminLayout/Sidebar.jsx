import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ConciergeBell, CalendarDays, Users, Bed, 
  CreditCard, Settings, FileText, Moon, Activity, Shield,
  BookOpen, Tags, ClipboardList, Brush, ShoppingCart, Package, 
  HeartHandshake, Receipt, IndianRupee, Building, Megaphone,
  ChevronDown, ChevronRight, Coffee, Smartphone, Sparkles
} from 'lucide-react';
import clsx from 'clsx';
import { MODULE_OF_NAV_GROUP, canAccessModule, usePms } from '../../store/pmsStore';

export const navGroups = [
  {
    label: 'FRONT DESK',
    icon: ConciergeBell,
    items: [
      { name: 'Dashboard', path: '/dashboard' },
      { name: 'Check-In', path: '/check-in' },
      { name: 'Check-Out', path: '/check-out' },
      { name: 'Room Rack', path: '/front-desk/room-rack' },
      { name: 'Reservations', path: '/reservations' },
    ]
  },
  {
    label: 'BOOKINGS',
    icon: BookOpen,
    items: [
      { name: 'Today Check (In-Out)', path: '/bookings/today-in-out' },
      { name: 'Make a Reservation', path: '/bookings/create' },
      { name: 'Hold Booking', path: '/bookings/hold' },
      { name: 'Booking Calendar', path: '/reservations/calendar' },
      { name: 'Booking Report', path: '/reservations/report' },
    ]
  },
  {
    label: 'GUESTS & MARKETING',
    icon: Users,
    items: [
      { name: 'Guest Directory', path: '/guests/directory' },
      { name: 'CRM', path: '/guests/crm' },
      { name: 'Campaigns Dashboard', path: '/campaigns/dashboard' },
      { name: 'Newsletter Builder', path: '/campaigns/create' },
    ]
  },
  {
    label: 'ROOM MANAGEMENT',
    icon: Bed,
    items: [
      { name: 'Rooms List', path: '/room-management/list' },
      { name: 'Room Status', path: '/room-management/status' },
      { name: 'Room Types', path: '/room-management/types' },
      { name: 'Availability Calendar', path: '/room-management/availability' },
      { name: 'Room Chart', path: '/room-management/chart' },
      { name: 'Room and Rate Plan', path: '/room-management/rate-plan' },
    ]
  },
  {
    label: 'RATE MANAGEMENT',
    icon: IndianRupee,
    items: [
      { name: 'Rates', path: '/rate-management/rates' },
      { name: 'Rate Season', path: '/rate-management/season' },
      { name: 'One Click Rate', path: '/rate-management/one-click' },
      { name: 'Discounts', path: '/rate-management/discounts' },
      { name: 'OTA Discounts', path: '/rate-management/ota-discounts' },
      { name: 'Payment Options', path: '/rate-management/payment-options' },
      { name: 'Add On Services', path: '/rate-management/addons' },
      { name: 'Mlos and StopSell', path: '/rate-management/mlos' },
      { name: 'Expedia Promotion', path: '/rate-management/expedia' },
      { name: 'Linked Rates', path: '/rate-management/linked' },
      { name: 'Channel Manager Sync', path: '/channel-manager' },
    ]
  },
  {
    label: 'HOUSEKEEPING',
    icon: Brush,
    items: [
      { name: 'Housekeeping Dashboard', path: '/housekeeping' },
      { name: 'Cleaning Tasks', path: '/housekeeping/tasks' },
      { name: 'Room Inspection', path: '/housekeeping/inspection' },
      { name: 'Housekeeping Setup', path: '/housekeeping/setup' },
      { name: 'Maintenance', path: '/housekeeping/maintenance' },
      { name: 'Lost & Found', path: '/lost-and-found' },
    ]
  },
  {
    label: 'HOTEL DETAILS',
    icon: Building,
    items: [
      { name: 'General Details', path: '/hotel/general' },
      { name: 'Amenities', path: '/hotel/amenities' },
      { name: 'Photo Gallery', path: '/hotel/photos' },
      { name: 'Property Policy', path: '/hotel/policies' },
      { name: 'Support', path: '/hotel/support' },
    ]
  },
  {
    label: 'DINING & AMENITIES',
    icon: Coffee,
    items: [
      { name: 'Service Terminal', path: '/dining/terminal' },
      { name: 'Menu & Item Setup', path: '/dining/items' },
      { name: 'Order History', path: '/dining/orders' },
      { name: 'Active Tabs', path: '/dining/active-tabs' },
    ]
  },
  {
    label: 'INVENTORY',
    icon: Package,
    items: [
      { name: 'Inventory Dashboard', path: '/inventory/dashboard' },
      { name: 'Products', path: '/inventory/products' },
      { name: 'Suppliers', path: '/inventory/suppliers' },
      { name: 'Stock In', path: '/inventory/stock-in' },
      { name: 'Stock Out', path: '/inventory/stock-out' },
    ]
  },
  {
    label: 'FINANCIAL',
    icon: CreditCard,
    items: [
      { name: 'Payments', path: '/payments' },
      { name: 'Invoices', path: '/invoices' },
      { name: 'Reports', path: '/financial/reports' },
      { name: 'Night Audit', path: '/night-audit' },
      { name: 'Petty Cash', path: '/petty-cash' },
      { name: 'Request Money', path: '/request-money' },
    ]
  },
  {
    label: 'REPORTS',
    icon: FileText,
    items: [
      { name: 'Reports Dashboard', path: '/reports/dashboard' },
      { name: 'Revenue Report', path: '/reports/revenue' },
      { name: 'Occupancy Report', path: '/reports/occupancy' },
      { name: 'Inventory Logs', path: '/reports/inventory-logs' },
      { name: 'Rate Logs', path: '/reports/rate-logs' },
      { name: 'Booking Analytics', path: '/reports/booking-analytics' },
      { name: 'Administration Report', path: '/reports/administration' },
      { name: 'Payment Report', path: '/reports/payment' },
      { name: 'GST Report', path: '/reports/gst' },
      { name: 'Credit Report', path: '/reservations/credit' },
    ]
  },
  {
    label: 'USER MANAGEMENT',
    icon: Shield,
    items: [
      { name: 'Users & Roles', path: '/users' },
      { name: 'Travel Agent', path: '/travel-agents' },
      { name: 'In-House Users', path: '/in-house-users' },
    ]
  },
  {
    label: 'GUEST EXPERIENCE',
    icon: Smartphone,
    items: [
      { name: 'Guest App Simulator', path: '/guest-portal' },
      { name: 'WhatsApp Automations', path: '/communications/whatsapp' },
    ]
  },
  {
    label: 'STAFF APPS',
    icon: Sparkles,
    items: [
      { name: 'Housekeeping Mobile', path: '/housekeeping-app' },
    ]
  },
  {
    label: 'MANAGEMENT',
    icon: Settings,
    items: [
      { name: 'Properties', path: '/properties' },
      { name: 'Activity Logs', path: '/activity-logs' },
      { name: 'Settings', path: '/settings' },
    ]
  }
];

// Privilege module a page belongs to (null for pages outside the menu, and the Dashboard).
export function moduleForPath(pathname) {
  if (pathname === '/dashboard') return null;
  for (const g of navGroups) {
    if (g.items.some((i) => pathname === i.path || pathname.startsWith(`${i.path}/`))) return MODULE_OF_NAV_GROUP[g.label] || null;
  }
  return null;
}

export default function Sidebar({ isCollapsed, isMobileOpen, setMobileOpen }) {
  const location = useLocation();
  usePms('users'); // re-render when privileges change
  const visibleGroups = navGroups
    .map((g) => ({ ...g, items: canAccessModule(MODULE_OF_NAV_GROUP[g.label]) ? g.items : g.items.filter((i) => i.path === '/dashboard') }))
    .filter((g) => g.items.length);
  const [expandedGroups, setExpandedGroups] = useState({});

  // Auto-expand group if a child route is active
  useEffect(() => {
    const currentPath = location.pathname;
    const newExpanded = { ...expandedGroups };
    navGroups.forEach((group) => {
      const isActive = group.items.some((item) => currentPath.startsWith(item.path));
      if (isActive) {
        newExpanded[group.label] = true;
      }
    });
    setExpandedGroups(newExpanded);
  }, [location.pathname]);

  const toggleGroup = (label) => {
    if (isCollapsed) return; // Prevent toggling when collapsed
    setExpandedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 md:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      <aside className={clsx(
        "fixed md:static inset-y-0 left-0 z-40 bg-gradient-to-b from-[#0B0F19] to-[#04060A] border-r border-slate-800/50 text-slate-300 transition-all duration-300 ease-in-out flex flex-col shadow-2xl",
        isCollapsed ? "w-20" : "w-72",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="h-20 flex items-center justify-center border-b border-slate-800/50 bg-transparent px-4 shrink-0 relative overflow-hidden">
          {/* Subtle glow effect behind logo */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full"></div>
          
          {isCollapsed ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="font-bold text-lg text-white tracking-tighter">LX</span>
            </div>
          ) : (
            <div className="flex items-center gap-3 w-full px-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                <span className="font-bold text-lg text-white tracking-tighter">LX</span>
              </div>
              <span className="font-black text-2xl text-white tracking-tight">
                LUX<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">PMS</span>
              </span>
            </div>
          )}
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar pb-24 space-y-1">
          {visibleGroups.map((group) => {
            const isExpanded = expandedGroups[group.label];
            const hasActiveChild = group.items.some(item => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`));

            return (
              <div key={group.label} className="mb-2">
                <button
                  onClick={() => toggleGroup(group.label)}
                  className={clsx(
                    "w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                    hasActiveChild && !isExpanded && !isCollapsed ? "bg-slate-800/60 text-white shadow-inner" : "hover:bg-slate-800/40 hover:text-white",
                    isCollapsed && "justify-center"
                  )}
                  title={isCollapsed ? group.label : ""}
                >
                  {/* Subtle active indicator */}
                  {hasActiveChild && !isCollapsed && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-blue-500 rounded-r-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                  )}
                  
                  <div className="flex items-center">
                    <group.icon className={clsx(
                      "w-5 h-5 flex-shrink-0 transition-transform duration-200", 
                      isCollapsed ? "" : "mr-3", 
                      hasActiveChild ? "text-blue-400 scale-110" : "text-slate-400 group-hover:text-slate-300 group-hover:scale-110"
                    )} />
                    {!isCollapsed && <span className={clsx("font-bold text-[11px] uppercase tracking-widest transition-colors", hasActiveChild ? "text-slate-200" : "text-slate-400 group-hover:text-slate-200")}>{group.label}</span>}
                  </div>
                  {!isCollapsed && (
                    <div className={clsx("w-5 h-5 rounded-md flex items-center justify-center transition-colors", isExpanded ? "bg-slate-800 text-white" : "text-slate-500 group-hover:text-slate-300")}>
                       {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </div>
                  )}
                </button>

                {!isCollapsed && isExpanded && (
                  <div className="mt-2 space-y-1 pl-4 pr-1 relative">
                    {/* Left border guideline for nested items */}
                    <div className="absolute left-[19px] top-2 bottom-2 w-[1px] bg-slate-800"></div>
                    
                    {group.items.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) => clsx(
                          "relative flex items-center px-4 py-2.5 rounded-lg transition-all duration-200 text-[13px] ml-5 overflow-hidden group font-medium",
                          isActive 
                            ? "bg-gradient-to-r from-blue-600/10 to-indigo-600/10 text-blue-400" 
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                        )}
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,1)]"></div>
                            )}
                            <span className={clsx("relative z-10 transition-transform duration-200", isActive ? "translate-x-1" : "group-hover:translate-x-1")}>
                              {item.name}
                            </span>
                          </>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
