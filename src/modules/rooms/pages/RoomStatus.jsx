import { roomsMockData } from '../../../mock/roomsData';
import { BedDouble, Sparkles, AlertTriangle } from 'lucide-react';

export default function RoomStatus() {
  const { rooms, statusColors } = roomsMockData;

  const getHousekeepingIcon = (status) => {
    switch(status) {
      case 'Clean': case 'Inspected': return <Sparkles className="w-4 h-4 mr-1.5" />;
      case 'Maintenance': return <AlertTriangle className="w-4 h-4 mr-1.5" />;
      default: return <BedDouble className="w-4 h-4 mr-1.5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room Status Grid</h1>
        <p className="text-sm text-slate-500 mt-1">Live operational view of all property units.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className={`rounded-lg border p-4 flex flex-col justify-between h-32 shadow-sm transition-shadow hover:shadow-md ${room.status === 'Out of Order' ? 'bg-slate-50 opacity-75' : 'bg-white'}`}>
            <div className="flex justify-between items-start">
              <span className="text-lg font-bold text-slate-900">{room.number}</span>
              <span className={`w-3 h-3 rounded-full border ${statusColors[room.status].split(' ')[0]} ${statusColors[room.status].split(' ')[2]}`} title={room.status}></span>
            </div>
            
            <div className="mt-auto">
              <div className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${statusColors[room.housekeeping]}`}>
                {getHousekeepingIcon(room.housekeeping)}
                {room.housekeeping}
              </div>
              <p className="text-xs text-slate-400 mt-2 truncate" title={room.type}>{room.type}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
