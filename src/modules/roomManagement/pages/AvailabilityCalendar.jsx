import { useState, useEffect } from 'react';
import { Loader2, Download, RefreshCw, Calendar as CalendarIcon } from 'lucide-react';
import { isoDate, normalizeRoom, normalizeRoomType, read, roomsOfType } from '../../../store/pmsStore';

export default function AvailabilityCalendar() {
  const [calendarData, setCalendarData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Generate the next 14 days headers
  const dateHeaders = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      full: isoDate(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' })
    };
  });

  // Inventory = rooms per category from Rooms List; booked = bookings of that category on the night;
  // blocked = rooms housekeeping has closed (repair / maintenance).
  const loadData = () => {
    setIsLoading(true);
    const types = read('roomTypes').map(normalizeRoomType).filter((t) => t.status === 'Active')
      .sort((a, b) => a.priority - b.priority || a.categoryName.localeCompare(b.categoryName));
    const rooms = read('rooms').map(normalizeRoom);
    const bookings = read('bookings');
    const data = types.map((t) => {
      const typeRooms = roomsOfType(rooms, t.categoryName);
      const blockedCount = typeRooms.filter((r) => r.hkStatus === 'Repair Required' || r.hkStatus === 'Closed for Maintenance').length;
      const dates = {};
      dateHeaders.forEach(({ full }) => {
        const booked = bookings.filter((b) => {
          if (b.roomType !== t.categoryName || ['Cancelled', 'Checked-Out', 'No-Show'].includes(b.status)) return false;
          const inD = b.checkIn || b.stayDates?.split(' to ')[0];
          const outD = b.checkOut || b.stayDates?.split(' to ')[1];
          return inD && outD && inD <= full && full < outD;
        }).length;
        dates[full] = { booked, blocked: blockedCount, available: Math.max(0, typeRooms.length - booked - blockedCount) };
      });
      return { categoryId: t.id, categoryName: t.categoryName, totalInventory: typeRooms.length, dates };
    });
    setCalendarData(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line
  }, []);

  // Calculate Overall Totals for the Footer
  const getOverallTotals = (dateString) => {
    let totalAvail = 0;
    let totalRooms = 0;
    calendarData.forEach(cat => {
      totalRooms += cat.totalInventory;
      if (cat.dates[dateString]) {
        totalAvail += cat.dates[dateString].available;
      }
    });
    const occPercentage = totalRooms > 0 ? Math.round(((totalRooms - totalAvail) / totalRooms) * 100) : 0;
    return { available: totalAvail, occ: occPercentage };
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Availability Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Live inventory distribution across all room categories.</p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4 mr-2" /> Download
          </button>
          <button onClick={loadData} className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-medium text-white hover:bg-brand-700 transition-colors">
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Sync Updates
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-24 flex justify-center text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="bg-brand-600 text-white text-left p-4 font-bold border-r border-brand-700 min-w-[280px] shadow-sm">
                    Room Category
                  </th>
                  <th className="bg-brand-500 text-white w-12 border-r border-brand-600">Type</th>
                  {dateHeaders.map((date) => (
                    <th key={date.full} className="bg-emerald-500 text-white border-r border-emerald-600 min-w-[80px] p-2 text-center">
                      <div className="text-[10px] uppercase font-bold tracking-wider opacity-90">{date.dayName}</div>
                      <div className="text-lg font-black leading-tight">{date.dateNum}</div>
                      <div className="text-[10px] uppercase font-bold tracking-wider opacity-90">{date.month}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {calendarData.map((category) => (
                  <tr key={category.categoryId} className="border-b-4 border-slate-200">
                    {/* Category Title Column */}
                    <td className="p-4 border-r border-slate-200 bg-white align-top">
                      <div className="font-bold text-slate-900">{category.categoryName}</div>
                      <div className="text-xs text-slate-500 mt-1">Total Inventory: ({category.totalInventory})</div>
                    </td>

                    {/* Stats Rows (Available, Booked, Blocked) */}
                    <td colSpan={dateHeaders.length + 1} className="p-0">
                      <table className="w-full h-full border-collapse text-center text-xs">
                        <tbody>
                          {/* AVAILABLE ROW */}
                          <tr className="bg-white">
                            <td className="w-12 border-r border-b border-slate-200 font-medium text-slate-500 py-2">Avail</td>
                            {dateHeaders.map(d => {
                              const avail = category.dates[d.full]?.available || 0;
                              return (
                                <td key={`avail-${d.full}`} className="border-r border-b border-slate-200 py-2 font-bold min-w-[80px]">
                                  <div className={`w-8 h-6 mx-auto flex items-center justify-center rounded ${avail > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                    {avail}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                          {/* BOOKED ROW */}
                          <tr className="bg-slate-50">
                            <td className="w-12 border-r border-b border-slate-200 font-medium text-slate-500 py-2">Booked</td>
                            {dateHeaders.map(d => (
                              <td key={`booked-${d.full}`} className="border-r border-b border-slate-200 py-2 font-medium min-w-[80px] text-slate-700">
                                {category.dates[d.full]?.booked || 0}
                              </td>
                            ))}
                          </tr>
                          {/* BLOCKED ROW */}
                          <tr className="bg-white">
                            <td className="w-12 border-r border-slate-200 font-medium text-slate-500 py-2">Block</td>
                            {dateHeaders.map(d => (
                              <td key={`blocked-${d.full}`} className="border-r border-slate-200 py-2 font-medium min-w-[80px] text-slate-400">
                                {category.dates[d.full]?.blocked || 0}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                ))}
              </tbody>
              
              {/* Footer Totals */}
              <tfoot>
                <tr className="bg-slate-800 text-white font-bold text-center">
                  <td colSpan={2} className="p-3 text-right pr-6 border-r border-slate-700">Available Inventory</td>
                  {dateHeaders.map(d => (
                    <td key={`tot-${d.full}`} className="p-3 border-r border-slate-700">{getOverallTotals(d.full).available}</td>
                  ))}
                </tr>
                <tr className="bg-slate-700 text-white font-bold text-center">
                  <td colSpan={2} className="p-3 text-right pr-6 border-r border-slate-600">Occupancy %</td>
                  {dateHeaders.map(d => {
                    const occ = getOverallTotals(d.full).occ;
                    return (
                      <td key={`occ-${d.full}`} className={`p-3 border-r border-slate-600 ${occ > 80 ? 'text-amber-400' : ''}`}>
                        {occ}%
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
