import { useState, useEffect } from 'react';
import { Loader2, UserCheck, LogOut, ArrowRightLeft } from 'lucide-react';
import { reservationService } from '../../../services/reservationService'; // Adjust path if needed

export default function TodaysActivity() {
  const [arrivals, setArrivals] = useState([]);
  const [departures, setDepartures] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadDailyData = async () => {
    try {
      setIsLoading(true);
      const allReservations = await reservationService.getAllReservations();
      
      // Get today's date in YYYY-MM-DD
      const today = new Date().toLocaleDateString('en-CA'); 
      
      const todaysArrivals = allReservations.filter(res => 
        res.checkIn === today && (res.status === 'Confirmed' || res.status === 'Pending')
      );

      const todaysDepartures = allReservations.filter(res => 
        res.checkOut === today && res.status === 'Checked-In'
      );
      
      setArrivals(todaysArrivals);
      setDepartures(todaysDepartures);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDailyData();
  }, []);

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await reservationService.updateStatus(id, newStatus);
      await loadDailyData(); // Refresh both lists automatically
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return <div className="p-24 flex justify-center text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Today's Check-In / Check-Out</h1>
        <p className="text-sm text-slate-500 mt-1">Unified view of all daily arrivals and departures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Arrivals Column */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-blue-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-blue-900 flex items-center">
              <UserCheck className="w-5 h-5 mr-2" /> Arrivals Today
            </h2>
            <span className="bg-blue-200 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
              {arrivals.length} Pending
            </span>
          </div>
          
          {arrivals.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">No pending arrivals.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {arrivals.map(res => (
                <li key={res.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{res.guestName}</p>
                    <p className="text-xs text-slate-500">{res.roomType}</p>
                  </div>
                  <button 
                    onClick={() => handleStatusUpdate(res.id, 'Checked-In')}
                    disabled={updatingId === res.id}
                    className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50 flex items-center"
                  >
                    {updatingId === res.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : 'Check In'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Departures Column */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-amber-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-amber-900 flex items-center">
              <LogOut className="w-5 h-5 mr-2" /> Departures Today
            </h2>
            <span className="bg-amber-200 text-amber-800 text-xs font-bold px-2 py-1 rounded-full">
              {departures.length} Pending
            </span>
          </div>
          
          {departures.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">No pending departures.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {departures.map(res => (
                <li key={res.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{res.guestName}</p>
                    <p className="text-xs text-slate-500">Bal: ₹{res.balance}</p>
                  </div>
                  <button 
                    onClick={() => handleStatusUpdate(res.id, 'Checked-Out')}
                    disabled={updatingId === res.id}
                    className="text-xs bg-amber-600 text-white px-3 py-1.5 rounded hover:bg-amber-700 disabled:opacity-50 flex items-center"
                  >
                    {updatingId === res.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : 'Check Out'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}
