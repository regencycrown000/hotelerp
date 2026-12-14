import { useState, useMemo } from 'react';
import { Loader2, Wind, Droplets, Wrench, RefreshCw, CheckCircle2 } from 'lucide-react';
import { usePms, withHkStatus } from '../../../store/pmsStore';

export default function RoomStatus() {
  const [rawRooms, setRawRooms] = usePms('rooms');
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('All');

  const rooms = useMemo(() => rawRooms.map(r => {
    const hk = r.condition || r.hkStatus || r.status;
    const displayStatus = (hk === 'Closed for Maintenance' || hk === 'Repair Required' || hk === 'Out of Order' || hk === 'Maintenance')
      ? 'Maintenance'
      : hk;
    return {
      ...r,
      room_number: r.roomNumber || r.id || r.room_number,
      category_name: r.categoryName || r.type || r.category_name,
      status: displayStatus
    };
  }), [rawRooms]);

  const handleStatusChange = async (roomId, newStatus) => {
    setUpdatingId(roomId);
    try {
      const hkStatus = newStatus === 'Maintenance' ? 'Closed for Maintenance' : newStatus;
      setRawRooms(prev => prev.map(r => {
        if (r.id === roomId || r.room_number === roomId || r.roomNumber === roomId) {
          const updated = withHkStatus(r, hkStatus);
          return {
            ...updated,
            status: newStatus === 'Maintenance' ? 'Maintenance' : (r.status === 'Maintenance' ? 'Available' : r.status)
          };
        }
        return r;
      }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter Logic
  const filteredRooms = filter === 'All' ? rooms : rooms.filter(r => r.status === filter);
  
  // KPI Counts
  const counts = {
    Clean: rooms.filter(r => r.status === 'Clean').length,
    Dirty: rooms.filter(r => r.status === 'Dirty').length,
    Maintenance: rooms.filter(r => r.status === 'Maintenance').length,
  };

  const StatusCard = ({ room }) => {
    const isClean = room.status === 'Clean';
    const isDirty = room.status === 'Dirty';
    const isMaint = room.status === 'Maintenance';

    return (
      <div className={`relative p-5 rounded-xl border transition-all duration-200 ${
        isClean ? 'bg-emerald-50 border-emerald-200 shadow-[0_4px_12px_-4px_rgba(16,185,129,0.2)]' : 
        isDirty ? 'bg-red-50 border-red-200 shadow-[0_4px_12px_-4px_rgba(239,68,68,0.2)]' : 
        'bg-amber-50 border-amber-200 shadow-[0_4px_12px_-4px_rgba(245,158,11,0.2)]'
      }`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className={`text-2xl font-black ${isClean ? 'text-emerald-900' : isDirty ? 'text-red-900' : 'text-amber-900'}`}>
              {room.room_number}
            </h3>
            <p className="text-xs font-medium text-slate-500 mt-1">{room.category_name}</p>
          </div>
          <div className={`p-2 rounded-full ${isClean ? 'bg-emerald-100 text-emerald-600' : isDirty ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {isClean ? <Wind className="w-5 h-5" /> : isDirty ? <Droplets className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
          </div>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-black/5">
          {!isClean && (
            <button 
              onClick={() => handleStatusChange(room.id, 'Clean')}
              disabled={updatingId === room.id}
              className="flex-1 bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 py-1.5 rounded text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {updatingId === room.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Mark Clean'}
            </button>
          )}
          {!isDirty && (
            <button 
              onClick={() => handleStatusChange(room.id, 'Dirty')}
              disabled={updatingId === room.id}
              className="flex-1 bg-white border border-red-200 text-red-700 hover:bg-red-50 py-1.5 rounded text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {updatingId === room.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Mark Dirty'}
            </button>
          )}
          {!isMaint && (
            <button 
              onClick={() => handleStatusChange(room.id, 'Maintenance')}
              disabled={updatingId === room.id}
              className="flex-none bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 p-1.5 rounded transition-colors disabled:opacity-50"
              title="Send to Maintenance"
            >
              <Wrench className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Housekeeping Status</h1>
          <p className="text-sm text-slate-500 mt-1">Live operational view of room cleanliness and maintenance.</p>
        </div>
      </div>

      {/* Filter Tabs & KPI */}
      <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200 flex flex-wrap gap-2">
        <button 
          onClick={() => setFilter('All')} 
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${filter === 'All' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          All Rooms ({rooms.length})
        </button>
        <button 
          onClick={() => setFilter('Clean')} 
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors flex items-center ${filter === 'Clean' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'}`}
        >
          <CheckCircle2 className="w-4 h-4 mr-2" /> Clean ({counts.Clean})
        </button>
        <button 
          onClick={() => setFilter('Dirty')} 
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors flex items-center ${filter === 'Dirty' ? 'bg-red-600 text-white' : 'text-red-700 hover:bg-red-50'}`}
        >
          <Droplets className="w-4 h-4 mr-2" /> Dirty ({counts.Dirty})
        </button>
        <button 
          onClick={() => setFilter('Maintenance')} 
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors flex items-center ${filter === 'Maintenance' ? 'bg-amber-500 text-white' : 'text-amber-700 hover:bg-amber-50'}`}
        >
          <Wrench className="w-4 h-4 mr-2" /> Maintenance ({counts.Maintenance})
        </button>
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredRooms.map(room => (
          <StatusCard key={room.id} room={room} />
        ))}
      </div>
    </div>
  );
}
