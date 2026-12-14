import { useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { MEAL_PLANS, logRateChange, newId, usePms } from '../../../store/pmsStore';
import CategoryTable, { StatusPill } from '../components/CategoryTable';
import RoomCategoryModal from '../components/RoomCategoryModal';

const EMPTY_PLAN = { id: '', roomTypeId: '', rateType: 'EP', status: 'Active', metaStatus: 'Active' };

export default function RoomAndRatePlan() {
  const [types] = usePms('roomTypes');
  const [plans, setPlans] = usePms('ratePlans');
  const [showCatModal, setShowCatModal] = useState(false);
  const [planForm, setPlanForm] = useState(null); // null = closed

  const typeName = (id) => types.find((t) => t.id === id)?.categoryName || '(deleted category)';

  const handleSavePlan = () => {
    if (!planForm.roomTypeId) {
      alert('Select a room type.');
      return;
    }
    const duplicate = plans.find((p) => p.roomTypeId === planForm.roomTypeId && p.rateType === planForm.rateType && p.id !== planForm.id);
    if (duplicate) {
      alert(`${typeName(planForm.roomTypeId)} already has a ${planForm.rateType} plan.`);
      return;
    }
    const entry = { ...planForm, id: planForm.id || newId('RP'), roomType: typeName(planForm.roomTypeId) };
    setPlans(planForm.id ? plans.map((p) => (p.id === entry.id ? entry : p)) : [...plans, entry]);
    logRateChange(planForm.id ? 'Rate plan updated' : 'Rate plan created', `${entry.roomType} – ${entry.rateType}`);
    setPlanForm(null);
  };

  const handleDeletePlan = (plan) => {
    if (!window.confirm(`Delete the ${plan.rateType} plan for ${typeName(plan.roomTypeId)}?`)) return;
    setPlans(plans.filter((p) => p.id !== plan.id));
    logRateChange('Rate plan deleted', `${typeName(plan.roomTypeId)} – ${plan.rateType}`);
  };

  const togglePlan = (plan, field) =>
    setPlans(plans.map((p) => (p.id === plan.id ? { ...p, [field]: p[field] === 'Active' ? 'Inactive' : 'Active' } : p)));

  const sortedPlans = [...plans].sort((a, b) => typeName(a.roomTypeId).localeCompare(typeName(b.roomTypeId)) || a.rateType.localeCompare(b.rateType));

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room & Rate Plan</h1>
        <p className="text-sm text-slate-500 mt-1">Room categories (from Room Types), occupancy limits, and the rate plans sold for each.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-700 text-sm tracking-wide uppercase">Added Room Categories</h3>
          <button onClick={() => setShowCatModal(true)} className="flex items-center px-4 py-2 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-1.5" /> Create Room Category
          </button>
        </div>
        <CategoryTable onCreate={() => setShowCatModal(true)} showAirbnb />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-700 text-sm tracking-wide uppercase mr-4">Added Rate Plan(s)</h3>
          <button
            onClick={() => setPlanForm({ ...EMPTY_PLAN, roomTypeId: types[0]?.id || '' })}
            disabled={!types.length}
            className="flex items-center px-3 py-1.5 bg-emerald-500 text-white rounded text-xs font-bold hover:bg-emerald-600 shadow-sm disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Create A Rate Plan
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-white border-b border-slate-100">
              <tr className="text-xs text-slate-900">
                <th className="px-6 py-4 font-bold">Room Type</th>
                <th className="px-6 py-4 font-bold text-center">Rate Type</th>
                <th className="px-6 py-4 font-bold text-center">Status</th>
                <th className="px-6 py-4 font-bold text-center">Meta Status</th>
                <th className="px-6 py-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedPlans.length === 0 && (
                <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-500">No rate plans yet.</td></tr>
              )}
              {sortedPlans.map((rp) => (
                <tr key={rp.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-bold text-slate-900">{typeName(rp.roomTypeId)}</td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">{rp.rateType}</td>
                  <td className="px-6 py-4 text-center"><StatusPill value={rp.status} onClick={() => togglePlan(rp, 'status')} /></td>
                  <td className="px-6 py-4 text-center"><StatusPill value={rp.metaStatus} onClick={() => togglePlan(rp, 'metaStatus')} /></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setPlanForm(rp)} className="p-1.5 text-blue-600 bg-blue-50 border border-blue-100 rounded hover:bg-blue-100" title="Edit"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeletePlan(rp)} className="flex items-center px-2 py-1.5 bg-rose-50 text-rose-600 border border-rose-100 rounded text-xs font-bold hover:bg-rose-100">
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCatModal && <RoomCategoryModal mode="create" onClose={() => setShowCatModal(false)} />}

      {planForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{planForm.id ? 'Update Rate Plan' : 'Add Rate Plan'}</h3>
              <button onClick={() => setPlanForm(null)} aria-label="Close"><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label htmlFor="plan-room-type" className="block text-xs font-bold text-slate-700 mb-1">Room Type</label>
                <select id="plan-room-type" value={planForm.roomTypeId} onChange={(e) => setPlanForm({ ...planForm, roomTypeId: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none">
                  {types.map((t) => <option key={t.id} value={t.id}>{t.categoryName}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="plan-rate-type" className="block text-xs font-bold text-slate-700 mb-1">Rate Type</label>
                <select id="plan-rate-type" value={planForm.rateType} onChange={(e) => setPlanForm({ ...planForm, rateType: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none">
                  {MEAL_PLANS.map((m) => <option key={m.code} value={m.code}>{m.label}</option>)}
                </select>
              </div>
              <button onClick={handleSavePlan} className="w-full py-2 bg-emerald-500 text-white rounded text-sm font-bold hover:bg-emerald-600">Save Rate Plan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
