import { useState } from 'react';
import { Building2, Plus, Edit2, CheckCircle2, Power, X, Save } from 'lucide-react';
import { newId, useActiveProperty, usePms } from '../../../store/pmsStore';

const EMPTY_FORM = {
  id: '',
  name: '',
  code: '',
  address: '',
  city: '',
  state: '',
  phone: '',
  email: '',
  gstin: '',
  checkInTime: '12:00',
  checkOutTime: '11:00',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  logo: '',
  status: 'Active',
};

export default function Properties() {
  const [properties, setProperties] = usePms('properties');
  const { propertyId: activeId, setActiveProperty } = useActiveProperty();
  const [editing, setEditing] = useState(null);

  const openCreate = () => setEditing({ ...EMPTY_FORM });
  const openEdit = (p) => setEditing({ ...EMPTY_FORM, ...p });

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.name.trim()) return alert('Hotel name is required.');
    const code = (editing.code || editing.name.slice(0, 3)).toUpperCase().slice(0, 6);
    const entry = {
      ...editing,
      id: editing.id || newId('PROP'),
      name: editing.name.trim(),
      code,
      currency: editing.currency || 'INR',
      timezone: editing.timezone || 'Asia/Kolkata',
    };
    const exists = properties.some((p) => p.id === entry.id);
    setProperties(exists ? properties.map((p) => (p.id === entry.id ? entry : p)) : [...properties, entry]);
    setEditing(null);
  };

  const toggleStatus = (prop) => {
    const activeCount = properties.filter((p) => p.status !== 'Inactive').length;
    if (prop.status !== 'Inactive' && activeCount <= 1) {
      return alert('At least one property must remain active.');
    }
    const nextStatus = prop.status === 'Inactive' ? 'Active' : 'Inactive';
    setProperties(properties.map((p) => (p.id === prop.id ? { ...p, status: nextStatus } : p)));
    if (nextStatus === 'Inactive' && prop.id === activeId) {
      const nextActive = properties.find((p) => p.id !== prop.id && p.status !== 'Inactive');
      if (nextActive) setActiveProperty(nextActive.id);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Properties</h1>
          <p className="text-sm text-slate-500 mt-1">Manage all hotels in your LuxePMS account. Each hotel has isolated rooms, rates, bookings, and reports.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center px-4 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Hotel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {properties.map((prop) => {
          const isCurrent = prop.id === activeId;
          const isInactive = prop.status === 'Inactive';
          return (
            <div
              key={prop.id}
              className={`bg-white rounded-xl border shadow-sm p-6 flex flex-col justify-between transition-all ${
                isCurrent ? 'border-[#000082] ring-1 ring-[#000082]/20' : 'border-slate-200'
              } ${isInactive ? 'opacity-65' : ''}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#000082] font-black text-sm shrink-0">
                      {prop.logo ? <img src={prop.logo} alt={prop.name} className="w-full h-full object-cover rounded-xl" /> : (prop.code || 'HTL')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold text-slate-900">{prop.name}</h3>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-[#000082] border border-indigo-200">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Code: <span className="font-mono font-bold text-slate-700">{prop.code}</span> · {prop.currency || 'INR'} · {prop.timezone || 'Asia/Kolkata'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isInactive ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'}`}>
                    {prop.status || 'Active'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-slate-600 border-t border-slate-100 pt-4">
                  <div><span className="text-slate-400">City/State:</span> {[prop.city, prop.state].filter(Boolean).join(', ') || '—'}</div>
                  <div><span className="text-slate-400">GSTIN:</span> {prop.gstin || '—'}</div>
                  <div><span className="text-slate-400">Phone:</span> {prop.phone || '—'}</div>
                  <div><span className="text-slate-400">Email:</span> {prop.email || '—'}</div>
                  <div><span className="text-slate-400">Check-In:</span> {prop.checkInTime || '12:00'}</div>
                  <div><span className="text-slate-400">Check-Out:</span> {prop.checkOutTime || '11:00'}</div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                {!isCurrent && !isInactive ? (
                  <button
                    onClick={() => setActiveProperty(prop.id)}
                    className="px-3 py-1.5 bg-indigo-50 text-[#000082] hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors"
                  >
                    Switch to Hotel
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">{isCurrent ? 'Currently selected' : 'Deactivated'}</span>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(prop)}
                    className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => toggleStatus(prop)}
                    className={`flex items-center gap-1 px-3 py-1.5 border rounded-lg text-xs font-bold ${
                      isInactive ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" /> {isInactive ? 'Activate' : 'Deactivate'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#000082]" />
                <h2 className="text-lg font-bold text-slate-900">{editing.id ? 'Edit Property' : 'Add New Property'}</h2>
              </div>
              <button onClick={() => setEditing(null)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hotel Name *</label>
                  <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="e.g. Crown Regency" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Code</label>
                  <input value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} maxLength={6} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase" placeholder="CRN" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                <input value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="Street address" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">City</label>
                  <input value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">State</label>
                  <input value={editing.state} onChange={(e) => setEditing({ ...editing, state: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">GSTIN</label>
                  <input value={editing.gstin} onChange={(e) => setEditing({ ...editing, gstin: e.target.value.toUpperCase() })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Check-In Time</label>
                  <input type="time" value={editing.checkInTime} onChange={(e) => setEditing({ ...editing, checkInTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Check-Out Time</label>
                  <input type="time" value={editing.checkOutTime} onChange={(e) => setEditing({ ...editing, checkOutTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Currency</label>
                  <input value={editing.currency} onChange={(e) => setEditing({ ...editing, currency: e.target.value.toUpperCase() })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Timezone</label>
                  <input value={editing.timezone} onChange={(e) => setEditing({ ...editing, timezone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Logo URL (optional)</label>
                  <input value={editing.logo} onChange={(e) => setEditing({ ...editing, logo: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" className="flex items-center px-5 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900">
                  <Save className="w-4 h-4 mr-2" /> Save Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
