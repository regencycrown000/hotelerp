import { useState, useEffect } from 'react';
import { 
  BedDouble, ArrowRightToLine, ArrowLeftFromLine, 
  Users, Calendar, Download, MoreVertical, CheckCircle2
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { datesBetween, isoDate, useActiveProperty, usePms } from '../../../store/pmsStore';
import { useAuthStore } from '../../../store/authStore';
import { downloadCsv, revenueReport, toCsv } from '../../reports/reportData';

const sparklineData1 = [{v: 10}, {v: 15}, {v: 12}, {v: 18}, {v: 14}, {v: 20}];
const sparklineData2 = [{v: 8}, {v: 25}, {v: 15}, {v: 28}, {v: 18}, {v: 30}];
const sparklineData3 = [{v: 30}, {v: 20}, {v: 25}, {v: 10}, {v: 15}, {v: 5}];
const sparklineData4 = [{v: 50}, {v: 55}, {v: 45}, {v: 60}, {v: 58}, {v: 68}];

export default function Dashboard() {
  const { property } = useActiveProperty();
  const user = useAuthStore((s) => s.user);
  const [weekRange, setWeekRange] = useState('This Week');
  const [stats, setStats] = useState({
    availableRooms: 0,
    totalRooms: 0,
    arrivals: 0,
    departures: 0,
    occupancyRate: 0,
  });

  const [roomBreakdown, setRoomBreakdown] = useState({
    available: 0,
    occupied: 0,
    reserved: 0,
    cleaning: 0,
    dirty: 0,
    outOfOrder: 0
  });

  const [activeRooms] = usePms('rooms');
  const [bookings] = usePms('bookings');
  const [orders] = usePms('posOrders');

  const [todaysActivity, setTodaysActivity] = useState([]);
  const [recentLog, setRecentLog] = useState([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState(0);
  const [revenueDelta, setRevenueDelta] = useState(0);
  const [revenueChartData, setRevenueChartData] = useState([]);

  useEffect(() => {
    const loadDashboardData = () => {
      const todayDate = new Date();
      const today = isoDate(todayDate);

      // 3. Calculate Room Breakdown (active property only)
      let available = 0, occupied = 0, dirty = 0, outOfOrder = 0;
      activeRooms.forEach(room => {
        if (room.status === 'Occupied') occupied++;
        else if (room.hkStatus === 'Repair Required' || room.hkStatus === 'Closed for Maintenance') outOfOrder++;
        else if (room.hkStatus === 'Dirty') dirty++;
        else available++;
      });

      const totalRooms = activeRooms.length;
      const occupancy = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;
      const reserved = bookings.filter(b => b.status === 'Confirmed').length;

      setRoomBreakdown({ available, occupied, reserved, cleaning: 0, dirty, outOfOrder });

      // 4. Calculate Arrivals & Departures (active property only)
      let arrivalsCount = 0;
      let departuresCount = 0;
      const activityTable = [];

      bookings.forEach(b => {
        const checkIn = b.checkIn || (b.stayDates ? b.stayDates.split(' to ')[0] : null);
        const checkOut = b.checkOut || (b.stayDates ? b.stayDates.split(' to ')[1] : null);

        if (!checkIn || !checkOut || ['Cancelled', 'No-Show'].includes(b.status)) return;
        
        if (checkIn === today) {
          arrivalsCount++;
          activityTable.push({ ...b, type: 'Arrival' });
        }
        if (checkOut === today) {
          departuresCount++;
          activityTable.push({ ...b, type: 'Departure' });
        }
        if (b.status === 'Checked-In' && checkIn !== today && checkOut !== today) {
          activityTable.push({ ...b, type: 'In-House' });
        }
      });

      // Weekly Revenue (This Week = last 7 days, Last Week = 7 days before that)
      const offsetDays = weekRange === 'Last Week' ? 7 : 0;
      const periodEnd = new Date(todayDate.getTime() - offsetDays * 86400000);
      const periodStart = new Date(periodEnd.getTime() - 6 * 86400000);
      const prevEnd = new Date(periodStart.getTime() - 86400000);
      const prevStart = new Date(prevEnd.getTime() - 6 * 86400000);

      const days = datesBetween(isoDate(periodStart), isoDate(periodEnd));
      const chart = days.map((d) => ({
        name: new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: revenueReport({ bookings, orders }, d, d).totals.total,
      }));
      const currentTotal = revenueReport({ bookings, orders }, isoDate(periodStart), isoDate(periodEnd)).totals.total;
      const prevTotal = revenueReport({ bookings, orders }, isoDate(prevStart), isoDate(prevEnd)).totals.total;
      const pct = prevTotal > 0 ? Math.round(((currentTotal - prevTotal) / prevTotal) * 1000) / 10 : (currentTotal > 0 ? 100 : 0);

      setRevenueChartData(chart);
      setWeeklyRevenue(currentTotal);
      setRevenueDelta(pct);

      setStats({
        availableRooms: available,
        totalRooms: totalRooms,
        arrivals: arrivalsCount,
        departures: departuresCount,
        occupancyRate: occupancy
      });
      
      setTodaysActivity(activityTable.slice(0, 5));

      // 5. Generate Recent Activity Log
      const logs = [];
      bookings.slice(0, 2).forEach(b => {
        const guestStr = (b.guestName || b.guest || "Guest").split(' ')[0];
        const roomStr = b.roomNumber || b.room || "Unassigned";
        logs.push({
          icon: 'booking',
          title: b.status === 'Checked-In' ? 'Guest checked in' : 'Reservation created',
          desc: `${guestStr} — Room ${roomStr}`,
          time: b.bookedOn || 'Recently'
        });
      });
      orders.slice(0, 2).forEach(o => {
        logs.push({
          icon: 'payment',
          title: 'Payment/Order received',
          desc: `₹${Number(o.total || 0).toFixed(2)} — ${o.guestOrRoom || 'Restaurant'}`,
          time: (o.date || o.timestamp || '').slice(0, 10) || 'Recently'
        });
      });
      setRecentLog(logs);
    };

    loadDashboardData();
  }, [activeRooms, bookings, orders, weekRange]);

  const pieData = [
    { name: 'Available', value: roomBreakdown.available, color: '#10b981' },
    { name: 'Occupied', value: roomBreakdown.occupied, color: '#3b82f6' },
    { name: 'Reserved', value: roomBreakdown.reserved, color: '#8b5cf6' },
    { name: 'Cleaning', value: roomBreakdown.cleaning, color: '#f59e0b' },
    { name: 'Dirty', value: roomBreakdown.dirty, color: '#ef4444' },
    { name: 'Out of Order', value: roomBreakdown.outOfOrder, color: '#64748b' },
  ].filter(item => item.value > 0);

  // Fallback for pie chart if all zeros
  if (pieData.length === 0) {
    pieData.push({ name: 'Empty', value: 1, color: '#f1f5f9' });
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6 bg-[#f8faff] min-h-screen">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-[28px] font-black text-slate-900 tracking-tight">{property?.name || 'Hotel'} – Dashboard</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Welcome back, {user?.name || 'System Admin'}! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all">
            <Calendar className="w-4 h-4 mr-2 text-slate-400" />
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            <ChevronDownIcon className="w-4 h-4 ml-2 text-slate-400" />
          </button>
          <button
            onClick={() => {
              const rows = revenueChartData.map((d) => ({ hotel: property?.name, day: d.name, revenue: d.revenue }));
              downloadCsv(`${(property?.code || 'hotel').toLowerCase()}-weekly-revenue.csv`, toCsv([
                { key: 'hotel', label: 'Hotel' },
                { key: 'day', label: 'Day' },
                { key: 'revenue', label: 'Revenue (INR)' },
              ], rows));
            }}
            className="flex items-center px-4 py-2.5 bg-indigo-600 rounded-lg text-sm font-bold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        
        {/* KPI 1 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 flex flex-col justify-between group h-[160px]">
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Available Rooms</p>
              <h3 className="text-4xl font-black text-slate-900">{stats.availableRooms}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">From {stats.totalRooms} Total Rooms</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300 shadow-sm">
              <BedDouble className="w-6 h-6" />
            </div>
          </div>
          <div className="h-10 -mx-6 -mb-6 mt-4 opacity-50">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData1}>
                <defs>
                  <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorBlue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 flex flex-col justify-between group h-[160px]">
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Today's Arrivals</p>
              <h3 className="text-4xl font-black text-slate-900">{stats.arrivals}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Check-ins Today</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300 shadow-sm">
              <ArrowRightToLine className="w-6 h-6" />
            </div>
          </div>
          <div className="h-10 -mx-6 -mb-6 mt-4 opacity-50">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData2}>
                <defs>
                  <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorGreen)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 flex flex-col justify-between group h-[160px]">
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Today's Departures</p>
              <h3 className="text-4xl font-black text-slate-900">{stats.departures}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Check-outs Today</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300 shadow-sm">
              <ArrowLeftFromLine className="w-6 h-6" />
            </div>
          </div>
          <div className="h-10 -mx-6 -mb-6 mt-4 opacity-50">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData3}>
                <defs>
                  <linearGradient id="colorYellow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorYellow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 flex flex-col justify-between group h-[160px]">
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Occupancy Rate</p>
              <h3 className="text-4xl font-black text-slate-900">{stats.occupancyRate}%</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Occupancy Today</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-500 group-hover:text-white transition-colors duration-300 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="h-10 -mx-6 -mb-6 mt-4 opacity-50">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData4}>
                <defs>
                  <linearGradient id="colorIndigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorIndigo)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        
        {/* Weekly Revenue Line Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6 flex flex-col min-h-[400px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-sm mb-2">Weekly Revenue</h3>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-black text-slate-900">₹{weeklyRevenue.toLocaleString('en-IN')}</span>
                <span className={`px-2 py-1 text-xs font-bold rounded-md flex items-center ${revenueDelta >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {revenueDelta >= 0 ? '↑' : '↓'} {Math.abs(revenueDelta)}% <span className="hidden sm:inline ml-1 font-medium opacity-75">vs last week</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select value={weekRange} onChange={(e) => setWeekRange(e.target.value)} className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg px-3 py-2 outline-none">
                <option>This Week</option>
                <option>Last Week</option>
              </select>
              <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 w-full mt-4 -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                  tickFormatter={(value) => `₹${value/1000}k`}
                  width={60}
                />
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#4f46e5" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Status Donut Chart */}
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6 flex flex-col min-h-[400px]">
          <h3 className="font-bold text-slate-900 text-sm mb-2">Room Status</h3>
          <div className="flex-1 flex flex-col items-center justify-center mt-2 relative">
            
            <div className="h-[200px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                    cornerRadius={5}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                    itemStyle={{ color: '#1e293b', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-slate-900">{stats.totalRooms}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Rooms</span>
              </div>
            </div>

            <div className="w-full mt-6 space-y-3">
              {[
                { label: 'Available', value: roomBreakdown.available, color: 'bg-emerald-500' },
                { label: 'Occupied', value: roomBreakdown.occupied, color: 'bg-blue-500' },
                { label: 'Reserved', value: roomBreakdown.reserved, color: 'bg-purple-500' },
                { label: 'Cleaning', value: roomBreakdown.cleaning, color: 'bg-amber-500' },
                { label: 'Dirty', value: roomBreakdown.dirty, color: 'bg-rose-500' },
                { label: 'Out of Order', value: roomBreakdown.outOfOrder, color: 'bg-slate-500' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center font-bold text-slate-600">
                    <span className={`w-3 h-3 rounded-full ${item.color} mr-3 shadow-sm`}></span>
                    {item.label}
                  </div>
                  <div className="flex items-center">
                    <span className="font-bold text-slate-900 mr-2">{item.value}</span>
                    <span className="text-slate-400 font-medium w-8 text-right">
                      {stats.totalRooms > 0 ? Math.round((item.value/stats.totalRooms)*100) : 0}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
          </div>
        </div>

      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        
        {/* Today's Activity */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">Today's Activity</h3>
            <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Room</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {todaysActivity.length > 0 ? (
                  todaysActivity.map((activity, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 flex items-center">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs mr-3 shadow-sm">
                          {(activity.guestName || activity.guest || "G").charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{activity.guestName || activity.guest || "Guest"}</div>
                          <div className="text-[11px] font-medium text-slate-400">{activity.id}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-600">
                        {activity.roomNumber || activity.room || "Unassigned"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${
                          activity.type === 'Arrival' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                          activity.type === 'Departure' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                          'bg-blue-50 text-blue-600 border-blue-100'
                        }`}>
                          {activity.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg">
                          {activity.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400 text-sm font-medium">
                      No activity scheduled for today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900 text-sm">Recent Activity</h3>
            <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">View All</button>
          </div>
          
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[15px] before:h-full before:w-[2px] before:bg-slate-100">
            {recentLog.length > 0 ? (
              recentLog.map((log, i) => (
                <div key={i} className="relative flex items-start gap-4 group">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm shrink-0 z-10 ${
                    log.icon === 'payment' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'
                  }`}>
                    {log.icon === 'payment' ? <BedDouble className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div className="pt-1.5">
                    <div className="font-bold text-slate-900 text-xs mb-1">{log.title}</div>
                    <div className="text-slate-500 font-medium text-[11px] mb-1">{log.desc}</div>
                    <div className="text-[10px] font-bold text-slate-400">{log.time}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm font-medium text-slate-400 text-center py-4">No recent activity found.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

// Icon helper for the header dropdown
function ChevronDownIcon(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  );
}
