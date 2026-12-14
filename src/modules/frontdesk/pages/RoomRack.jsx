import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { useGlobalState } from '../../../context/GlobalStateContext';
import { usePms } from '../../../store/pmsStore';

export default function RoomRack() {
  const navigate = useNavigate();
  const { bookings } = useGlobalState();
  const [dates, setDates] = useState([]);
  
  // Physical rooms from Rooms List
  const [roomList] = usePms('rooms');
  const rooms = roomList.map(r => r.roomNumber).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  useEffect(() => {
    // Generate the next 7 dates starting from today
    const next7Days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      next7Days.push({
        display: nextDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase(),
        value: nextDate.toISOString().split('T')[0] // 'YYYY-MM-DD'
      });
    }
    setDates(next7Days);
  }, []);

  // Helper function to check if a specific date falls within a booking's stayDates
  const isDateInBookingRange = (targetDate, stayDatesStr, checkInStr, checkOutStr) => {
    let checkIn, checkOut;
    
    if (checkInStr && checkOutStr && checkInStr !== "TBD" && checkOutStr !== "TBD") {
      checkIn = new Date(checkInStr);
      checkOut = new Date(checkOutStr);
    } else if (stayDatesStr) {
      const parts = stayDatesStr.split(' to ');
      if (parts.length !== 2) return false;
      checkIn = new Date(parts[0]);
      checkOut = new Date(parts[1]);
    } else {
      return false;
    }

    const current = new Date(targetDate);
    // A guest stays the night BEFORE check-out, so we use < checkOut
    return current >= checkIn && current < checkOut;
  };

  // Helper function to find a booking for a specific room and date
  const getBookingForCell = (roomNumber, dateValue) => {
    return bookings.find(b => {
      // Fuzzy match the room
      const roomVal = String(b.roomNumber || b.room || "");
      const matchesRoom = roomVal === roomNumber || roomVal === `RM-${roomNumber}`;
      const matchesDate = isDateInBookingRange(dateValue, b.stayDates, b.checkIn, b.checkOut);
      return matchesRoom && matchesDate;
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room Rack</h1>
        <p className="text-sm text-slate-500 mt-1">Visual timeline of physical room assignments and availability.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div className="flex items-center text-sm font-bold text-slate-700">
            <Calendar className="w-4 h-4 mr-2 text-slate-400" />
            Next 7 Days View
          </div>
          <div className="flex gap-4 text-xs font-bold">
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-emerald-500 mr-1.5"></span> Checked-In</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-blue-500 mr-1.5"></span> Confirmed</div>
          </div>
        </div>

        {/* The Grid */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase border-b border-r border-slate-100 w-32">
                  Room
                </th>
                {dates.map((date, index) => (
                  <th key={index} className="px-4 py-4 font-bold text-slate-400 text-xs uppercase text-center border-b border-r border-slate-100 min-w-[120px]">
                    {date.display}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {rooms.map(room => (
                <tr key={room} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-slate-900 border-r border-slate-100">
                    {room}
                  </td>
                  {dates.map((date, index) => {
                    const booking = getBookingForCell(room, date.value);
                    const guestName = booking?.guestName || booking?.guest || "Guest";
                    
                    return (
                      <td key={index} className="p-1 border-r border-slate-100 relative h-16">
                        {booking && (
                          <div 
                            onClick={() => navigate(`/reservations/${booking.id}`)}
                            className={`absolute inset-1 p-2 rounded-md flex flex-col justify-center cursor-pointer shadow-sm transition-all hover:opacity-90 hover:scale-[1.02] overflow-hidden ${
                              booking.status === 'Checked-In' ? 'bg-emerald-500 text-white' : 'bg-blue-500 text-white'
                            }`}
                          >
                            <span className="font-bold text-xs truncate leading-tight">{guestName}</span>
                            <span className="text-[10px] opacity-80 truncate">{booking.id}</span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
