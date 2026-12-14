import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Filter, Search, Plus } from 'lucide-react';
import { calendarMockData } from '../../../mock/calendarData';
import { Link } from 'react-router-dom';

export default function BookingCalendar() {
  const { dates, roomRows, bookings } = calendarMockData;
  const [view, setView] = useState('Week');

  // Helper to find bookings for a specific room to render on the timeline
  const getRoomBookings = (roomId) => {
    return bookings.filter(b => b.roomId === roomId);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Booking Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Interactive tape chart for room assignments.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-md p-1 shadow-sm">
            {['Day', 'Week', 'Month'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 text-sm font-medium rounded ${view === v ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {v}
              </button>
            ))}
          </div>
          <button className="flex items-center px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
            <Filter className="w-4 h-4 mr-2 text-slate-400" /> Filters
          </button>
        </div>
      </div>

      {/* Calendar Toolbar */}
      <div className="bg-white rounded-t-lg border border-slate-200 p-3 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded border border-transparent">
              Today
            </button>
            <button className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center">
            <CalIcon className="w-5 h-5 mr-2 text-slate-400" />
            August 2026
          </h2>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Find booking..." 
            className="pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-md focus:ring-1 focus:ring-brand-500 focus:outline-none w-48 lg:w-64"
          />
        </div>
      </div>

      {/* Calendar Grid Area */}
      <div className="bg-white border-x border-b border-slate-200 rounded-b-lg flex-1 overflow-auto flex shadow-sm relative custom-scrollbar">
        
        {/* Timeline Container */}
        <div className="min-w-[1000px] w-full flex flex-col relative">
          
          {/* Days Header Row */}
          <div className="flex sticky top-0 z-20 bg-slate-50 border-b border-slate-200 shadow-sm">
            {/* Corner Cell */}
            <div className="w-48 shrink-0 border-r border-slate-200 p-3 bg-slate-50 flex items-end">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rooms</span>
            </div>
            {/* Dates */}
            <div className="flex-1 grid grid-cols-7 divide-x divide-slate-200">
              {dates.map((d, i) => (
                <div key={i} className={`p-2 text-center flex flex-col items-center justify-center ${d.isToday ? 'bg-brand-50/50' : ''}`}>
                  <span className={`text-xs font-medium mb-1 ${d.isToday ? 'text-brand-600' : 'text-slate-500'}`}>{d.day}</span>
                  <span className={`text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full ${d.isToday ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-900'}`}>
                    {d.dayNum}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Room Rows & Grid */}
          <div className="flex-1 flex flex-col relative">
            {roomRows.map((group, gIdx) => (
              <div key={gIdx}>
                {/* Room Category Divider */}
                <div className="flex bg-slate-100 border-b border-slate-200">
                  <div className="w-48 shrink-0 px-3 py-2 border-r border-slate-200">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{group.type}</span>
                  </div>
                  <div className="flex-1"></div>
                </div>

                {/* Individual Rooms */}
                {group.rooms.map((room) => {
                  const roomBookings = getRoomBookings(room.id);

                  return (
                    <div key={room.id} className="flex border-b border-slate-100 group relative min-h-[60px]">
                      {/* Room Label (Sticky Left) */}
                      <div className="w-48 shrink-0 border-r border-slate-200 p-3 bg-white sticky left-0 z-10 flex items-center justify-between group-hover:bg-slate-50 transition-colors">
                        <span className="font-semibold text-slate-900">{room.number}</span>
                        <button className="text-slate-300 hover:text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Grid Cells & Bookings Area */}
                      <div className="flex-1 grid grid-cols-7 relative divide-x divide-slate-100">
                        {/* Empty background cells */}
                        {dates.map((_, i) => <div key={i} className="h-full w-full group-hover:bg-slate-50/50 transition-colors border-dashed"></div>)}

                        {/* Booking Blocks (Absolute positioned over the grid) */}
                        {roomBookings.map((booking) => (
                          <Link 
                            to={`/reservations/${booking.id}`}
                            key={booking.id}
                            className={`absolute top-2 bottom-2 rounded border shadow-sm flex items-center px-3 hover:opacity-90 transition-opacity overflow-hidden z-10 text-white ${booking.color}`}
                            style={{
                              left: `calc(${(booking.startIndex / 7) * 100}% + 4px)`,
                              width: `calc(${(booking.duration / 7) * 100}% - 8px)`
                            }}
                            title={`${booking.guest} (${booking.status})`}
                          >
                            <span className="text-xs font-medium truncate">{booking.guest}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
