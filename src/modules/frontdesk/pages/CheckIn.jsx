import { useState, useEffect } from 'react';
import { Loader2, UserCheck, Search, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../../../services/reservationService';
import { useGlobalState } from '../../../context/GlobalStateContext';

export default function CheckIn() {
  const navigate = useNavigate();
  const { bookings, updateBookingStatus } = useGlobalState();
  const [arrivals, setArrivals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const pendingArrivals = bookings.filter(b => b.status === 'Confirmed');
    setArrivals(pendingArrivals);
  }, [bookings]);

  const handleCheckIn = async (id) => {
    updateBookingStatus(id, 'Checked-In');
    
    // Find the guest details
    const guest = bookings.find(b => b.id === id);
    const guestName = guest?.guestName || guest?.guest || 'Guest';
    const roomNumber = guest?.roomNumber || guest?.room || 'TBA';
    
    // --- WHATSAPP AUTOMATION: CHECK-IN TRIGGER ---
    const welcomeMessage = `Welcome to LUXPMS, ${guestName}! Tap here to view your digital room key and order in-room dining: luxpms.com/guest/${roomNumber}`;
    
    const newLog = {
      id: 'wa_' + Date.now(),
      timestamp: new Date().toISOString(),
      type: 'check_in',
      guestName: guestName,
      roomNumber: roomNumber,
      message: welcomeMessage
    };

    const existingLogs = JSON.parse(localStorage.getItem('global_whatsapp_logs')) || [];
    localStorage.setItem('global_whatsapp_logs', JSON.stringify([...existingLogs, newLog]));
    window.dispatchEvent(new Event('whatsapp_log_updated'));

    alert("WhatsApp Welcome Message Sent"); 
  };

  const filteredArrivals = arrivals.filter(guest => {
    const name = guest.guestName || guest.guest || "";
    const id = guest.id || "";
    return name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           id.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Today's Arrivals</h1>
        <p className="text-sm text-slate-500 mt-1">Manage guest check-ins and room assignments for today.</p>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <div className="relative max-w-sm w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md bg-white text-sm focus:ring-brand-500"
              placeholder="Search arrivals by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm font-medium text-slate-600 bg-slate-200 px-3 py-1 rounded-full">
            Pending Arrivals: {arrivals.length}
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center text-brand-600"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : error ? (
          <div className="p-6 text-center text-red-500 bg-red-50">{error}</div>
        ) : filteredArrivals.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Guest & ID</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Stay Dates</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Room</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredArrivals.map((arrival) => (
                  <tr key={arrival.id} className="hover:bg-slate-50 transition-colors bg-white">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{arrival.guestName || arrival.guest || "Guest"}</div>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">{arrival.id}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {arrival.stayDates ? arrival.stayDates : (
                        <>{arrival.checkIn} to {arrival.checkOut}</>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{arrival.roomNumber || arrival.room || "Unassigned"}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => navigate(`/reservations/${arrival.id}`)}
                        className="inline-flex items-center px-4 py-2 bg-[#000082] text-white rounded text-sm font-bold shadow-sm hover:bg-blue-900"
                      >
                        <UserCheck className="w-4 h-4 mr-2" /> Process
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-24 text-center bg-white">
            <UserCheck className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-900">Queue Clear</h3>
            <p className="text-slate-500 text-sm mt-1">There are no pending arrivals scheduled for today.</p>
          </div>
        )}
      </div>
    </div>
  );
}
