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
export default function CategoryTable({ onCreate, showAirbnb = false }) {
  const [types, setTypes] = usePms('roomTypes');
  const [rooms] = usePms('rooms');
  const [plans, setPlans] = usePms('ratePlans');
  const [modal, setModal] = useState(null); // { kind: 'view'|'edit'|'hk'|'airbnb', category }
  const [airbnb, setAirbnb] = usePms('airbnbConfig');
  const [listingUrl, setListingUrl] = useState('');
  const listingOf = (cat) => (airbnb?.connected?.[cat.id] === false ? null : airbnb?.listings?.[cat.id] || (airbnb?.connected?.[cat.id] ? { url: '' } : null));
  const saveListing = (cat, url) => setAirbnb((prev) => {
    const listings = { ...(prev?.listings || {}) };
    const connected = { ...(prev?.connected || {}) };
    if (url === null) { delete listings[cat.id]; connected[cat.id] = false; }
    else { listings[cat.id] = { url, linkedAt: new Date().toISOString() }; connected[cat.id] = true; }
    return { ...(prev || {}), listings, connected };
  });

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
              {showAirbnb && <th className="px-3 py-3 font-bold text-center">Airbnb</th>}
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
                  {showAirbnb && (
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => { setListingUrl(listingOf(cat)?.url || ''); setModal({ kind: 'airbnb', category: cat }); }}
                        className={`px-2 py-1 rounded text-xs font-bold whitespace-nowrap ${listingOf(cat) ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-500 text-white hover:bg-rose-600'}`}
                        title={listingOf(cat)?.url || 'Link this category to its Airbnb listing'}
                      >
                        {listingOf(cat) ? 'Connected' : 'Connect'}
                      </button>
                    </td>
                  )}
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
      {modal?.kind === 'airbnb' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Airbnb · {modal.category.categoryName}</h3>
            <p className="text-xs text-slate-500">
              Paste this category's Airbnb listing link to mark it connected. LuxePMS does not have Airbnb API access, so rates and
              availability are not pushed to Airbnb automatically; update them in Airbnb too.
            </p>
            <input
              value={listingUrl}
              onChange={(e) => setListingUrl(e.target.value)}
              placeholder="https://www.airbnb.co.in/rooms/..."
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
            <div className="flex justify-between gap-2">
              {listingOf(modal.category) ? (
                <button onClick={() => { saveListing(modal.category, null); setModal(null); }} className="px-3 py-2 text-xs font-bold text-rose-600 border border-rose-200 rounded">Disconnect</button>
              ) : <span />}
              <div className="flex gap-2">
                <button onClick={() => setModal(null)} className="px-3 py-2 text-xs font-bold text-slate-600 border border-slate-200 rounded">Cancel</button>
                <button
                  onClick={() => {
                    const url = listingUrl.trim();
                    if (!/^https?:\/\/([a-z0-9-]+\.)*airbnb\.[a-z.]+\//i.test(url)) return alert('Enter the Airbnb listing link (it starts with https://www.airbnb.).');
                    saveListing(modal.category, url);
                    setModal(null);
                  }}
                  className="px-3 py-2 text-xs font-bold text-white bg-rose-500 rounded"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {modal?.kind === 'hk' && <HkNumberModal category={modal.category} onClose={() => setModal(null)} />}
      {(modal?.kind === 'view' || modal?.kind === 'edit') && (
        <RoomCategoryModal category={modal.category} mode={modal.kind} onClose={() => setModal(null)} />
      )}
    </>
  );
}
