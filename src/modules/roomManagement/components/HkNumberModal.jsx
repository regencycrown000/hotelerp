import { useState } from 'react';
import { X } from 'lucide-react';
import { defaultHkLabel, roomsOfType, saveRoomType, usePms } from '../../../store/pmsStore';

// "Update HK Room Number": the label housekeeping sees for each room, e.g. "2nd Floor - 201".
export default function HkNumberModal({ category, onClose }) {
  const [rooms] = usePms('rooms');
  const assigned = roomsOfType(rooms, category.categoryName);
  const [labels, setLabels] = useState(() =>
    Object.fromEntries(assigned.map((r) => [r.roomNumber, category.hkNumbers?.[r.roomNumber] || defaultHkLabel(r)])));

  const handleSave = () => {
    saveRoomType({ ...category, hkNumbers: { ...category.hkNumbers, ...labels } });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Update HK Room Number</h3>
            <p className="text-xs text-slate-500">{category.categoryName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm" aria-label="Close"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {assigned.length === 0 && <p className="text-sm text-slate-500">No rooms in this category. Add rooms in Rooms List first.</p>}
          {assigned.map((r) => (
            <div key={r.id} className="grid grid-cols-[80px_1fr] items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Room {r.roomNumber}</span>
              <input
                value={labels[r.roomNumber]}
                onChange={(e) => setLabels({ ...labels, [r.roomNumber]: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#000082]/20"
              />
            </div>
          ))}
        </div>
        <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600">Cancel</button>
          <button onClick={handleSave} disabled={!assigned.length} className="px-6 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold disabled:opacity-50">Save HK Numbers</button>
        </div>
      </div>
    </div>
  );
}
