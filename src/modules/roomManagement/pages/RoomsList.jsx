import { useState } from 'react';
import { Plus, Search, Edit, Trash2, DoorClosed, X } from 'lucide-react';
import { HK_STATUSES, defaultHkLabel, logInventoryChange, normalizeRoom, saveRoomType, usePms, withHkStatus, getActivePropertyId, roomIdFor, readRaw, newId } from '../../../store/pmsStore';

const EMPTY = { id: '', roomNumber: '', categoryName: '', floor: 'Floor 1', status: 'Available', hkStatus: 'Clean' };
const FLOORS = ['Ground Floor', 'Floor 1', 'Floor 2', 'Floor 3', 'Floor 4', 'Floor 5'];

const hkColor = {
  Clean: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Dirty: 'bg-amber-50 text-amber-700 border-amber-200',
  'Repair Required': 'bg-rose-50 text-rose-700 border-rose-200',
  'Closed for Maintenance': 'bg-slate-100 text-slate-600 border-slate-300',
};

export default function RoomsList() {
  const [rooms, setRooms] = usePms('rooms');
  const [roomTypes] = usePms('roomTypes');
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState(null); // null = modal closed

  const handleSaveRoom = () => {
    const roomNumber = form.roomNumber.trim();
    if (!roomNumber || !form.categoryName) {
      alert('Please enter a Room Number and select a Category.');
      return;
    }
    // Room numbers are unique within this hotel only (rooms holds the active hotel's rooms).
    if (rooms.some((r) => r.roomNumber.trim().toLowerCase() === roomNumber.toLowerCase() && r.id !== form.id)) {
      alert(`Room ${roomNumber} already exists in this hotel.`);
      return;
    }
    const propertyId = getActivePropertyId();
    let id = form.id || roomIdFor(propertyId, roomNumber);
    if (!form.id && readRaw('rooms').some((r) => r?.id === id)) id = newId(roomIdFor(propertyId, roomNumber)); // never reuse another room's id
    const saved = withHkStatus(normalizeRoom({ ...form, roomNumber, id, propertyId }), form.hkStatus);
    setRooms((prev) => (form.id ? prev.map((r) => (r.id === form.id ? saved : r)) : [saved, ...prev]));

    // Give the room a default housekeeping label on its category.
    const type = roomTypes.find((t) => t.categoryName === saved.categoryName);
    if (type && !type.hkNumbers[roomNumber]) saveRoomType({ ...type, hkNumbers: { ...type.hkNumbers, [roomNumber]: defaultHkLabel(saved) } });

    logInventoryChange(form.id ? 'Room updated' : 'Room added', `${roomNumber} (${saved.categoryName}, ${saved.floor})`);
    setForm(null);
  };

  const handleDelete = (room) => {
    if (!window.confirm(`Delete room ${room.roomNumber}?`)) return;
    setRooms((prev) => prev.filter((rm) => rm.id !== room.id));
    logInventoryChange('Room deleted', `${room.roomNumber} (${room.categoryName})`);
  };

  const setHk = (room, hkStatus) => {
    setRooms((prev) => prev.map((r) => (r.id === room.id ? withHkStatus(r, hkStatus) : r)));
    logInventoryChange('Housekeeping status changed', `${room.roomNumber}: ${room.hkStatus} → ${hkStatus}`);
  };

  const q = searchQuery.toLowerCase();
  const filteredRooms = rooms
    .filter((room) => room.roomNumber.toLowerCase().includes(q) || room.categoryName.toLowerCase().includes(q))
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Rooms List</h1>
          <p className="text-sm text-slate-500 mt-1">Physical room inventory, occupancy and housekeeping status.</p>
        </div>
        <button onClick={() => setForm({ ...EMPTY, categoryName: roomTypes[0]?.categoryName || '' })} className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-900">
          <Plus className="w-4 h-4 mr-2" /> Add New Room
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by room number or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082]"
            />
          </div>
          <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700">Total Rooms: {filteredRooms.length}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-xs text-slate-400 uppercase">
                <th className="px-6 py-4 font-bold">Room Number</th>
                <th className="px-6 py-4 font-bold">Room Category</th>
                <th className="px-6 py-4 font-bold">Floor</th>
                <th className="px-6 py-4 font-bold">HK Label</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Housekeeping</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => {
                  const type = roomTypes.find((t) => t.categoryName === room.categoryName);
                  return (
                    <tr key={room.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center font-bold text-slate-900"><DoorClosed className="w-4 h-4 mr-3 text-slate-400" />{room.roomNumber}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-medium">{room.categoryName || <span className="text-rose-500">No category</span>}</td>
                      <td className="px-6 py-4 text-slate-600">{room.floor}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{type?.hkNumbers[room.roomNumber] || defaultHkLabel(room)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded text-xs font-bold border ${room.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : room.status === 'Reserved' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                          {room.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={room.hkStatus}
                          onChange={(e) => setHk(room, e.target.value)}
                          aria-label={`Housekeeping status for room ${room.roomNumber}`}
                          className={`px-2 py-1 rounded text-xs font-bold border outline-none ${hkColor[room.hkStatus]}`}
                        >
                          {HK_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button onClick={() => setForm(room)} className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50" title="Edit"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(room)} className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-slate-500">No rooms found. Add a physical room to get started!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900">{form.id ? `Edit Room ${form.roomNumber}` : 'Add New Room'}</h3>
              <button onClick={() => setForm(null)} className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm border border-slate-100" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide" htmlFor="room-number">Room Number *</label>
                  <input id="room-number" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#000082]/20" placeholder="e.g. 101" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide" htmlFor="room-floor">Floor</label>
                  <select id="room-floor" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm bg-white outline-none">
                    {[...new Set([...FLOORS, form.floor])].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide" htmlFor="room-category">Room Category *</label>
                <select id="room-category" value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm bg-white outline-none">
                  <option value="">-- Select a Category --</option>
                  {roomTypes.map((type) => <option key={type.id} value={type.categoryName}>{type.categoryName}</option>)}
                </select>
                {roomTypes.length === 0 && <p className="text-xs text-rose-500 mt-1">Please create a Room Type first in the Room Types menu.</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide" htmlFor="room-hk">Housekeeping Status</label>
                <select id="room-hk" value={form.hkStatus} onChange={(e) => setForm({ ...form, hkStatus: e.target.value })} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm bg-white outline-none">
                  {HK_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button onClick={() => setForm(null)} className="px-5 py-2.5 text-sm font-bold text-slate-600">Cancel</button>
              <button onClick={handleSaveRoom} className="px-6 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-900">Save Room</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
