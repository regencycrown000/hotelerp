import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User, CreditCard, Hash } from 'lucide-react';
import { normalizeRoom, normalizeRoomType, read } from '../../../store/pmsStore';

export default function RoomChart() {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [hoveredBooking, setHoveredBooking] = useState(null);

  const daysToShow = 14; // 2-week view

  useEffect(() => {
    // 1. Fetch Rooms from your existing Rooms List database
    // Rooms List grouped in Room Types order (priority).
    const types = read('roomTypes').map(normalizeRoomType);
    const order = (name) => {
      const t = types.find((x) => x.categoryName === name);
      return t ? t.priority : 999;
    };
    const activeRooms = read('rooms').map(normalizeRoom)
      .map((r) => ({ ...r, category: r.categoryName || 'Unassigned' }))
      .sort((a, b) => order(a.category) - order(b.category) || a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));
    setRooms(activeRooms);

    // 2. Fetch Bookings; older ones use stayDates, newer ones checkIn/checkOut.
    const savedBookings = read('bookings').map((b) => {
      const [sIn, sOut] = (b.stayDates || '').split(' to ');
      return { ...b, _in: b.checkIn && b.checkIn !== 'TBD' ? b.checkIn : sIn, _out: b.checkOut && b.checkOut !== 'TBD' ? b.checkOut : sOut };
    });
    setBookings(savedBookings);
  }, []);

  // --- DATE MATH UTILS ---
  const generateDates = () => {
    const dates = [];
    for (let i = 0; i < daysToShow; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const dates = generateDates();

  const handleNextWeek = () => {
    const next = new Date(startDate);
    next.setDate(next.getDate() + 7);
    setStartDate(next);
  };

  const handlePrevWeek = () => {
    const prev = new Date(startDate);
    prev.setDate(prev.getDate() - 7);
    setStartDate(prev);
  };

  const setToday = () => {
    setStartDate(new Date());
  };

  const formatDateString = (dateObj) => {
    return dateObj.toISOString().split('T')[0];
  };

  // --- BOOKING BAR CALCULATION ---
  const getBookingStyles = (checkInStr, checkOutStr) => {
    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);
    const chartStart = dates[0];
    const chartEnd = dates[dates.length - 1];

    // If booking is completely outside our 14-day window, don't render it
    if (checkOut <= chartStart || checkIn > chartEnd) return null;

    // Calculate start position (clamped to start of chart)
    const effectiveStart = checkIn < chartStart ? chartStart : checkIn;
    const startDiffTime = Math.abs(effectiveStart - chartStart);
    const startDiffDays = Math.ceil(startDiffTime / (1000 * 60 * 60 * 24));
    
    // Calculate length (clamped to end of chart)
    const effectiveEnd = checkOut > chartEnd ? new Date(chartEnd.getTime() + 86400000) : checkOut;
    const lengthDiffTime = Math.abs(effectiveEnd - effectiveStart);
    const lengthDays = Math.ceil(lengthDiffTime / (1000 * 60 * 60 * 24));

    // Convert to percentages (each day is 100% / 14)
    const dayWidth = 100 / daysToShow;
    const left = startDiffDays * dayWidth;
    const width = lengthDays * dayWidth;

    return {
      left: `${left}%`,
      width: `${width}%`,
      isCutLeft: checkIn < chartStart,
      isCutRight: checkOut > chartEnd
    };
  };

  // Group rooms by category for a premium organized look
  const groupedRooms = rooms.reduce((acc, room) => {
    const cat = room.category || room.type || 'Standard Rooms';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(room);
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 flex flex-col h-[calc(100vh-100px)]">
      
      {/* Header & Controls */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tape Chart (Room Grid)</h1>
          <p className="text-sm text-slate-500 mt-1">Drag-and-drop operational view of all physical room assignments.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
          <button onClick={handlePrevWeek} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={setToday} className="px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors flex items-center">
            <CalendarIcon className="w-4 h-4 mr-2" />
            Today
          </button>
          <button onClick={handleNextWeek} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden relative">
        
        {/* Dates Header Row */}
        <div className="flex border-b border-slate-200 bg-slate-50 shrink-0 sticky top-0 z-20">
          <div className="w-48 shrink-0 p-4 border-r border-slate-200 flex items-end">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Room / Category</span>
          </div>
          <div className="flex-1 flex">
            {dates.map((date, i) => {
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              const isToday = date.toDateString() === new Date().toDateString();
              
              return (
                <div key={i} className={`flex-1 flex flex-col items-center justify-center py-3 border-r border-slate-100 relative ${isWeekend ? 'bg-slate-100/50' : ''}`}>
                  {isToday && <div className="absolute top-0 w-full h-1 bg-blue-500"></div>}
                  <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isToday ? 'text-blue-600' : 'text-slate-400'}`}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className={`text-lg font-black ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>
                    {date.getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart Body */}
        <div className="flex-1 overflow-y-auto">
          {Object.entries(groupedRooms).map(([category, catRooms], catIdx) => (
            <div key={catIdx}>
              {/* Category Header */}
              <div className="bg-slate-100/50 border-y border-slate-200 p-2 pl-4 sticky left-0 z-10">
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{category}</span>
              </div>
              
              {/* Room Rows */}
              {catRooms.map((room) => {
                // Find bookings for this room
                const roomBookings = bookings.filter(b => {
                  if (!b._in || !b._out) return false;
                  // Handle different room ID formats ("101", "RM-101", etc)
                  const bookedRoom = String(b.roomNumber ?? b.room ?? '');
                  const matchesRoom = bookedRoom === room.roomNumber || bookedRoom === String(room.id);
                  // Handle Checked-Out (we might still want to see them on past dates, but filter out cancelled)
                  return matchesRoom && b.status !== 'Cancelled';
                });

                return (
                  <div key={room.id} className="flex border-b border-slate-100 hover:bg-slate-50/50 group">
                    {/* Room Label (Sticky Left) */}
                    <div className="w-48 shrink-0 p-4 border-r border-slate-200 bg-white group-hover:bg-slate-50/50 flex items-center justify-between z-10">
                      <div>
                        <div className="font-bold text-slate-900">Room {room.roomNumber}</div>
                        <div className="text-[10px] text-slate-400 uppercase tracking-wider">{room.status} · {room.hkStatus}</div>
                      </div>
                    </div>
                    
                    {/* Timeline Grid & Bookings */}
                    <div className="flex-1 relative flex">
                      {/* Grid Background Lines */}
                      {dates.map((date, i) => (
                        <div key={i} className={`flex-1 border-r border-slate-100/50 ${
                          (date.getDay() === 0 || date.getDay() === 6) ? 'bg-slate-50/30' : ''
                        }`}></div>
                      ))}

                      {/* Render Bookings for this room */}
                      {roomBookings.map((booking, bIdx) => {
                        const checkInStr = `${booking._in}T00:00:00`;
                        const checkOutStr = `${booking._out}T00:00:00`;
                        
                        const styles = getBookingStyles(checkInStr, checkOutStr);
                        if (!styles) return null; // Outside viewport

                        // Determine color based on status
                        let colorClass = "from-blue-400 to-indigo-500 shadow-blue-500/30"; // Confirmed
                        if (booking.status === 'Checked-In') colorClass = "from-emerald-400 to-teal-500 shadow-emerald-500/30";
                        if (booking.status === 'Checked-Out') colorClass = "from-slate-400 to-slate-500 shadow-slate-500/30 opacity-70";

                        return (
                          <div 
                            key={bIdx}
                            className={`absolute top-2 bottom-2 bg-gradient-to-r ${colorClass} rounded-lg shadow-md cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex items-center px-3 z-10 overflow-hidden border border-white/20`}
                            style={{ 
                              left: styles.left, 
                              width: styles.width,
                              borderTopLeftRadius: styles.isCutLeft ? '0' : '0.5rem',
                              borderBottomLeftRadius: styles.isCutLeft ? '0' : '0.5rem',
                              borderTopRightRadius: styles.isCutRight ? '0' : '0.5rem',
                              borderBottomRightRadius: styles.isCutRight ? '0' : '0.5rem',
                            }}
                            onMouseEnter={() => setHoveredBooking(booking)}
                            onMouseLeave={() => setHoveredBooking(null)}
                          >
                            <span className="text-xs font-bold text-white truncate drop-shadow-sm">
                              {booking.guest}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Premium Glassmorphism Tooltip */}
        {hoveredBooking && (
          <div className="absolute z-50 bottom-8 left-1/2 -translate-x-1/2 pointer-events-none animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900/90 backdrop-blur-md text-white p-4 rounded-xl shadow-2xl border border-white/10 w-72">
              <div className="flex justify-between items-start mb-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-bold text-lg leading-tight">{hoveredBooking.guest}</h3>
                  <p className="text-xs text-slate-400 mt-1">{hoveredBooking.id}</p>
                </div>
                <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md ${
                  hoveredBooking.status === 'Checked-In' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'
                }`}>
                  {hoveredBooking.status}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-slate-300">
                  <CalendarIcon className="w-4 h-4 mr-2 text-slate-400" />
                  {hoveredBooking.stayDates}
                </div>
                <div className="flex items-center text-sm text-slate-300">
                  <Hash className="w-4 h-4 mr-2 text-slate-400" />
                  Room {hoveredBooking.room}
                </div>
                <div className="flex items-center text-sm text-slate-300">
                  <CreditCard className="w-4 h-4 mr-2 text-slate-400" />
                  ₹{hoveredBooking.total || '0'} Total
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
