import { useMemo } from 'react';
import { TrendingUp, Users, Building, Wallet, FileBarChart, ArrowRight, BarChart3, PieChart, Activity, IndianRupee, Shield, CreditCard } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { dashboardData } from '../reportData';
import { useActiveProperty } from '../../../store/pmsStore';

export default function ReportsDashboard() {
  const { property, propertyId } = useActiveProperty();
  // Computed from bookings, POS orders, rooms and change logs stored for the active property.
  const data = useMemo(() => dashboardData(), [propertyId]);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  const periodText = `${data.period.from} to ${data.period.to}`;

  // Configuration for the report modules launchpad
  const reportModules = [
    { title: 'Revenue Report', desc: 'Room and POS revenue.', icon: <Wallet className="w-5 h-5 text-emerald-500" />, link: '/reports/revenue', color: 'bg-emerald-50' },
    { title: 'Occupancy Report', desc: 'Rooms sold per night.', icon: <Users className="w-5 h-5 text-blue-500" />, link: '/reports/occupancy', color: 'bg-blue-50' },
    { title: 'Inventory Logs', desc: 'Room and category changes.', icon: <Building className="w-5 h-5 text-amber-500" />, link: '/reports/inventory-logs', color: 'bg-amber-50' },
    { title: 'Rate Logs', desc: 'Rate, season and discount changes.', icon: <IndianRupee className="w-5 h-5 text-rose-500" />, link: '/reports/rate-logs', color: 'bg-rose-50' },
    { title: 'Booking Analytics', desc: 'Channel, room type and status.', icon: <PieChart className="w-5 h-5 text-purple-500" />, link: '/reports/booking-analytics', color: 'bg-purple-50' },
    { title: 'Administration Report', desc: 'Staff actions from activity logs.', icon: <Shield className="w-5 h-5 text-slate-500" />, link: '/reports/administration', color: 'bg-slate-100' },
    { title: 'Payment Report', desc: 'Collected and pending payments.', icon: <CreditCard className="w-5 h-5 text-teal-500" />, link: '/reports/payment', color: 'bg-teal-50' },
  ];

  // Find max value for the simple CSS bar chart (avoid divide-by-zero when there is no revenue)
  const maxRevenue = Math.max(1, ...data.revenueTrend.map(d => d.revenue));

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{property?.name} – Executive Reports</h1>
          <p className="text-sm text-slate-500 mt-1">High-level overview of property performance and report generation.</p>
        </div>
        <div className="flex gap-3">
          <NavLink to="/reports/revenue" className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm">
            <FileBarChart className="w-4 h-4 mr-2" /> Month-to-Date Revenue
          </NavLink>
        </div>
      </div>

      {/* KPI METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Revenue</p>
            <div className="p-2 bg-emerald-50 rounded-lg"><TrendingUp className="w-5 h-5 text-emerald-600" /></div>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{formatINR(data.kpis.totalRevenue)}</h3>
          <p className="text-xs font-bold text-slate-400 mt-2">{periodText}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Occupancy</p>
            <div className="p-2 bg-blue-50 rounded-lg"><Building className="w-5 h-5 text-blue-600" /></div>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{data.kpis.occupancyRate}%</h3>
          <p className="text-xs font-bold text-slate-400 mt-2">{periodText}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">ADR (Avg Daily Rate)</p>
            <div className="p-2 bg-purple-50 rounded-lg"><Wallet className="w-5 h-5 text-purple-600" /></div>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{formatINR(data.kpis.adr)}</h3>
          <p className="text-xs font-bold text-slate-400 mt-2">Room revenue ÷ room nights sold</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">RevPAR</p>
            <div className="p-2 bg-amber-50 rounded-lg"><Activity className="w-5 h-5 text-amber-600" /></div>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{formatINR(data.kpis.revPar)}</h3>
          <p className="text-xs font-bold text-slate-400 mt-2">Room revenue ÷ room nights available</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CHART AREA */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-base font-bold text-slate-800">7-Day Revenue Trend</h2>
            <BarChart3 className="w-5 h-5 text-slate-400" />
          </div>
          
          {/* Simple CSS-based Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {data.revenueTrend.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center flex-1 group">
                <div 
                  className="w-full bg-[#000082] rounded-t-sm opacity-80 group-hover:opacity-100 transition-all relative"
                  style={{ height: `${(item.revenue / maxRevenue) * 100}%`, minHeight: '10px' }}
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity">
                    {formatINR(item.revenue)}
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-500 mt-3 uppercase">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT REPORTS / EXPORTS */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-bold text-slate-800">Recent Changes</h2>
            <FileBarChart className="w-5 h-5 text-slate-400" />
          </div>
          <div className="space-y-4">
            {data.recent.length === 0 && <p className="text-sm text-slate-500">No rate or inventory changes yet.</p>}
            {data.recent.map(entry => (
              <NavLink key={entry.id} to={entry.type === 'Rate' ? '/reports/rate-logs' : '/reports/inventory-logs'} className="block p-3 border border-slate-100 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group">
                <p className="text-xs font-bold text-indigo-600 mb-1">{entry.type}</p>
                <h4 className="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#000082] transition-colors">{entry.action}</h4>
                <div className="text-xs text-slate-500 truncate">{entry.details}</div>
                <div className="text-[11px] text-slate-400 mt-1">{new Date(entry.at).toLocaleString('en-IN')}</div>
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      {/* REPORT LAUNCHPAD */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Generate Department Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reportModules.map((mod, idx) => (
            <NavLink key={idx} to={mod.link} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-[#000082] hover:shadow-md transition-all group flex flex-col justify-between h-full">
              <div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${mod.color}`}>
                  {mod.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{mod.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{mod.desc}</p>
              </div>
              <div className="mt-4 flex items-center text-sm font-bold text-[#000082] opacity-0 group-hover:opacity-100 transition-opacity">
                Generate <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </NavLink>
          ))}
        </div>
      </div>

    </div>
  );
}
