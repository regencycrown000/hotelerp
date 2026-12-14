import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BookingCalendar() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // Fetch master database
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    setBookings(savedBookings);
  }, []);

  // --- CALENDAR MATH ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // --- BOOKING MATCHING LOGIC ---
  const getBookingsForDate = (day) => {
    const targetDate = new Date(year, month, day);
    targetDate.setHours(0, 0, 0, 0);

    return bookings.filter(b => {
      let checkInDate, checkOutDate;
      
      if (b.stayDates) {
        const parts = b.stayDates.split(' to ');
        if (parts.length !== 2) return false;
        checkInDate = new Date(parts[0]);
        checkOutDate = new Date(parts[1]);
      } else if (b.checkIn && b.checkOut) {
        checkInDate = new Date(b.checkIn);
        checkOutDate = new Date(b.checkOut);
      } else {
        return false;
      }
      
      checkInDate.setHours(0, 0, 0, 0);
      checkOutDate.setHours(0, 0, 0, 0);

      // Inclusive of check-in, exclusive of check-out (guest doesn't sleep there on checkout day)
      return targetDate >= checkInDate && targetDate < checkOutDate;
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Checked-In': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-100px)] flex flex-col">
      {/* Header & Controls */}
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Booking Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Monthly overview of all confirmed and pending reservations.</p>
        </div>
        
        <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-50 text-slate-600 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="px-4 py-2 font-bold text-slate-700 flex items-center border-x border-slate-200 min-w-[160px] justify-center">
            <CalendarIcon className="w-4 h-4 mr-2 text-slate-400" />
            {monthNames[month]} {year}
          </div>
          <button onClick={handleNextMonth} className="p-2 hover:bg-slate-50 text-slate-600 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
        
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 shrink-0">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-wider border-r border-slate-100 last:border-0">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr">
          
          {/* Empty padding days before the 1st of the month */}
          {Array.from({ length: firstDayOfMonth }).map((_, index) => (
            <div key={`empty-${index}`} className="border-r border-b border-slate-100 bg-slate-50/50 p-2"></div>
          ))}

          {/* Actual days of the month */}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const dayBookings = getBookingsForDate(day);
            const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

            return (
              <div key={day} className={`border-r border-b border-slate-100 p-1.5 flex flex-col transition-colors hover:bg-slate-50 ${isToday ? 'bg-blue-50/30' : 'bg-white'}`}>
                <div className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-[#000082] text-white' : 'text-slate-700'}`}>
                  {day}
                </div>
                
                {/* Render Bookings for this day */}
                <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                  {dayBookings.map(booking => {
                    const guestName = booking.guestName || booking.guest || "Guest";
                    const roomName = booking.roomNumber || booking.room || "Unassigned";
                    
                    return (
                      <div 
                        key={booking.id}
                        onClick={() => navigate(`/reservations/${booking.id}`)}
                        className={`text-[10px] px-1.5 py-1 rounded border font-medium truncate cursor-pointer hover:opacity-80 shadow-sm transition-opacity ${getStatusColor(booking.status)}`}
                        title={`${guestName} - ${roomName}`}
                      >
                        {guestName.split(' ')[0]} {/* Show just first name to save space */}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          
          {/* Empty padding days at the end of the month to complete the grid */}
          {Array.from({ length: (7 - ((firstDayOfMonth + daysInMonth) % 7)) % 7 }).map((_, index) => (
            <div key={`empty-end-${index}`} className="border-r border-b border-slate-100 bg-slate-50/50 p-2"></div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-end gap-4 shrink-0">
          <div className="flex items-center text-xs font-bold text-slate-600">
            <span className="w-3 h-3 rounded bg-blue-100 border border-blue-200 mr-1.5"></span> Confirmed
          </div>
          <div className="flex items-center text-xs font-bold text-slate-600">
            <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200 mr-1.5"></span> Checked-In
          </div>
          <div className="flex items-center text-xs font-bold text-slate-600">
            <span className="w-3 h-3 rounded bg-yellow-100 border border-yellow-200 mr-1.5"></span> Pending
          </div>
        </div>
      </div>
    </div>
  );
}
