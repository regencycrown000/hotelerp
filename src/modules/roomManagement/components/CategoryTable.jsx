import { useState } from 'react';
import { Eye, Edit, Trash2, Settings, Bed } from 'lucide-react';
import { logInventoryChange, roomsOfType, saveRoomType, usePms } from '../../../store/pmsStore';
import RoomCategoryModal from './RoomCategoryModal';
import HkNumberModal from './HkNumberModal';

export const StatusPill = ({ value, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={onClick ? 'Click to toggle' : undefined}
    className={`px-2 py-1 rounded text-[10px] font-bold tracking-wide uppercase border ${value === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'} ${onClick ? 'hover:opacity-80' : 'cursor-default'}`}
  >
    {value}
  </button>
);

// The room categories table shared by Room Types and Room & Rate Plan.
export default function CategoryTable({ onCreate }) {
  const [types, setTypes] = usePms('roomTypes');
  const [rooms] = usePms('rooms');
  const [plans, setPlans] = usePms('ratePlans');
  const [modal, setModal] = useState(null); // { kind: 'view'|'edit'|'hk', category }

  const sorted = [...types].sort((a, b) => a.priority - b.priority || a.categoryName.localeCompare(b.categoryName));
  const toggle = (cat, field) => saveRoomType({ ...cat, [field]: cat[field] === 'Active' ? 'Inactive' : 'Active' });

  const handleDelete = (cat) => {
    const count = roomsOfType(rooms, cat.categoryName).length;
    if (count) {
      alert(`${cat.categoryName} still has ${count} room(s) in Rooms List. Move or delete those rooms first.`);
      return;
    }
    if (!window.confirm(`Delete ${cat.categoryName} and its rate plans?`)) return;
    setTypes(types.filter((t) => t.id !== cat.id));
    setPlans(plans.filter((p) => p.roomTypeId !== cat.id));
    logInventoryChange('Room category deleted', cat.categoryName);
  };

  if (!types.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[320px] text-center px-4">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4"><Bed className="w-8 h-8 text-slate-300" /></div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">No Room Categories Configured</h3>
        <p className="text-sm text-slate-500 max-w-sm mb-6">Create your first room category to get started with inventory management.</p>
        <button onClick={onCreate} className="px-4 py-2 bg-white border-2 border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50">Add First Category</button>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500 uppercase">
              <th className="px-4 py-3 font-bold">Category</th>
              <th className="px-3 py-3 font-bold">Type</th>
              <th className="px-3 py-3 font-bold text-center">Base Occp</th>
              <th className="px-3 py-3 font-bold text-center">Max Occp</th>
              <th className="px-3 py-3 font-bold text-center">E Bed / Cost</th>
              <th className="px-3 py-3 font-bold text-center">Child / Cost</th>
              <th className="px-3 py-3 font-bold text-center">Room Count</th>
              <th className="px-3 py-3 font-bold">Room Numbers</th>
              <th className="px-3 py-3 font-bold text-center">Priority</th>
              <th className="px-3 py-3 font-bold text-right">Default Rate</th>
              <th className="px-3 py-3 font-bold text-center">Status</th>
              <th className="px-3 py-3 font-bold text-center">Meta Status</th>
              <th className="px-3 py-3 font-bold text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sorted.map((cat) => {
              const assigned = roomsOfType(rooms, cat.categoryName);
              return (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-900">{cat.categoryName}</td>
                  <td className="px-3 py-3 text-slate-600">{cat.categoryType}</td>
                  <td className="px-3 py-3 text-center text-slate-600">{cat.baseOccupancy}</td>
                  <td className="px-3 py-3 text-center text-slate-600">{cat.maxOccupancy}</td>
                  <td className="px-3 py-3 text-center text-slate-600">{cat.extraBeds} / ₹{cat.extraBedCost}</td>
                  <td className="px-3 py-3 text-center text-slate-600">{cat.children} / ₹{cat.childCost}</td>
                  <td className="px-3 py-3 text-center font-bold">{assigned.length}</td>
                  <td className="px-3 py-3 text-slate-600 text-xs max-w-[180px]">{assigned.map((r) => r.roomNumber).join(', ') || '—'}</td>
                  <td className="px-3 py-3 text-center text-slate-600">{cat.priority}</td>
                  <td className="px-3 py-3 text-right font-medium">₹{cat.baseRate.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-3 text-center"><StatusPill value={cat.status} onClick={() => toggle(cat, 'status')} /></td>
                  <td className="px-3 py-3 text-center"><StatusPill value={cat.metaStatus} onClick={() => toggle(cat, 'metaStatus')} /></td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => setModal({ kind: 'view', category: cat })} className="p-1.5 text-slate-500 border border-slate-200 rounded hover:bg-slate-100" title="View"><Eye className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setModal({ kind: 'edit', category: cat })} className="p-1.5 text-blue-600 border border-blue-100 bg-blue-50 rounded hover:bg-blue-100" title="Edit"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setModal({ kind: 'hk', category: cat })} className="flex items-center px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-bold hover:bg-emerald-200 whitespace-nowrap" title="Update HK Room Number">
                        <Settings className="w-3 h-3 mr-1" /> HK Number
                      </button>
                      <button onClick={() => handleDelete(cat)} className="p-1.5 text-rose-500 border border-rose-100 rounded hover:bg-rose-50" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {modal?.kind === 'hk' && <HkNumberModal category={modal.category} onClose={() => setModal(null)} />}
      {(modal?.kind === 'view' || modal?.kind === 'edit') && (
        <RoomCategoryModal category={modal.category} mode={modal.kind} onClose={() => setModal(null)} />
      )}
    </>
  );
}
