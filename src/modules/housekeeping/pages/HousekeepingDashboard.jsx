import { useState, useEffect } from 'react';
import { Sparkles, BedDouble, AlertCircle, CheckCircle2, MessageSquare, Clock } from 'lucide-react';

export default function HousekeepingDashboard() {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);

  // Default rooms if database is empty
  const defaultRooms = [
    { id: '101', type: 'Standard', status: 'Occupied', condition: 'Clean' },
    { id: '102', type: 'Standard', status: 'Vacant', condition: 'Dirty' },
    { id: '201', type: 'Deluxe', status: 'Occupied', condition: 'Clean' },
    { id: '202', type: 'Deluxe', status: 'Vacant', condition: 'Clean' },
    { id: '301', type: 'Suite', status: 'Vacant', condition: 'Dirty' }
  ];

  useEffect(() => {
    const loadData = () => {
      // 1. Load Rooms
      const savedRooms = JSON.parse(localStorage.getItem('global_rooms'));
      if (savedRooms && savedRooms.length > 0) {
        setRooms(savedRooms);
      } else {
        setRooms(defaultRooms);
        localStorage.setItem('global_rooms', JSON.stringify(defaultRooms));
      }

      // 2. Load Live Service Requests from the Guest App!
      const savedRequests = JSON.parse(localStorage.getItem('global_service_requests') || '[]');
      setRequests(savedRequests);
    };
    
    loadData();
    
    // Auto-refresh every 5 seconds to catch new checkouts and mobile orders
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // --- ACTIONS ---
  const handleUpdateCondition = (roomId, newCondition) => {
    const updatedRooms = rooms.map(r => 
      r.id === roomId ? { ...r, condition: newCondition } : r
    );
    setRooms(updatedRooms);
    localStorage.setItem('global_rooms', JSON.stringify(updatedRooms));
  };

  const handleCompleteRequest = (requestId) => {
    const updatedRequests = requests.map(req => 
      req.id === requestId ? { ...req, status: 'Completed' } : req
    );
    setRequests(updatedRequests);
    localStorage.setItem('global_service_requests', JSON.stringify(updatedRequests));
  };

  // --- STATS ---
  const dirtyRoomsCount = rooms.filter(r => r.condition === 'Dirty').length;
  const pendingRequests = requests.filter(r => r.status === 'Pending');

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Housekeeping & Operations</h1>
        <p className="text-sm text-slate-500 mt-1">Manage room cleaning statuses and live guest service tickets.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Dirty Rooms</p>
            <h3 className="text-2xl font-bold text-rose-600">{dirtyRoomsCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Pending Tickets</p>
            <h3 className="text-2xl font-bold text-amber-600">{pendingRequests.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Rooms Cleaned</p>
            <h3 className="text-2xl font-bold text-emerald-600">
              {rooms.filter(r => r.condition === 'Clean').length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Master Room Grid */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center">
            <BedDouble className="w-4 h-4 text-slate-400 mr-2" />
            <h3 className="font-bold text-slate-900 text-sm">Room Status Board</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead className="bg-white border-b border-slate-100 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Room</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Occupancy</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Condition</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rooms.map(room => (
                  <tr key={room.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900 text-base">{room.roomNumber || room.id}</span>
                      <span className="block text-xs text-slate-500">{room.categoryName || room.type}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">{room.status}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                        room.condition === 'Clean' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'
                      }`}>
                        {room.condition}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {room.condition === 'Dirty' && (
                        <button 
                          onClick={() => handleUpdateCondition(room.id, 'Clean')}
                          className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors"
                        >
                          Mark Clean
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Live Guest Tickets Sidebar */}
        <div className="bg-slate-50 rounded-xl shadow-sm border border-slate-200 flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
            <div className="flex items-center">
              <MessageSquare className="w-4 h-4 text-slate-400 mr-2" />
              <h3 className="font-bold text-slate-900 text-sm">Live Guest Tickets</h3>
            </div>
            {pendingRequests.length > 0 && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {requests.length > 0 ? (
              requests.map(req => (
                <div key={req.id} className={`p-4 rounded-xl border ${req.status === 'Pending' ? 'bg-white border-blue-200 shadow-sm' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-900 text-sm">Room {req.room}</h4>
                    <span className="text-[10px] font-bold text-slate-400">{req.time}</span>
                  </div>
                  
                  <div className="space-y-1 mb-3">
                    {req.items && req.items.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {req.items.map((item, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-100">
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                    {req.note && <p className="text-xs text-slate-600 italic mt-2">"{req.note}"</p>}
                  </div>
                  
                  {req.status === 'Pending' ? (
                    <button 
                      onClick={() => handleCompleteRequest(req.id)}
                      className="w-full py-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-200 flex items-center justify-center hover:bg-emerald-100 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Mark Completed
                    </button>
                  ) : (
                    <div className="text-center text-xs font-bold text-emerald-600">Completed</div>
                  )}
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-4">
                <MessageSquare className="w-8 h-8 mb-3 opacity-20" />
                <p className="text-sm font-medium">No service tickets</p>
                <p className="text-xs mt-1">Requests sent from the Guest App will appear here instantly.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
