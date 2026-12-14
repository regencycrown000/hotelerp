import { useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_TYPES, newId, normalizeRoomType, roomsOfType, saveRoomType, usePms } from '../../../store/pmsStore';
import { Field as KitField } from '../../../components/ui/FormKit';

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#000082]/20 focus:border-[#000082] outline-none disabled:bg-slate-50 disabled:text-slate-600';
const labelCls = 'block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide';

const Field = (props) => <KitField labelClassName={labelCls} {...props} />;

function Toggle({ value, onChange, disabled }) {
  const on = value === 'Active';
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(on ? 'Inactive' : 'Active')}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-bold ${on ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
    >
      <span className={`w-8 h-4 rounded-full relative transition-colors ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${on ? 'left-4' : 'left-0.5'}`} />
      </span>
      {value}
    </button>
  );
}

const EMPTY = normalizeRoomType({ id: '', categoryName: '', baseRate: 0, extraBeds: 0, children: 0 });

// mode: 'create' | 'edit' | 'view'
export default function RoomCategoryModal({ category, mode = 'create', onClose }) {
  const [rooms] = usePms('rooms');
  const [types] = usePms('roomTypes');
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(category || {}), categoryName: category?.categoryName || '' }));
  const readOnly = mode === 'view';
  const assigned = category ? roomsOfType(rooms, category.categoryName) : [];
  const set = (k) => (e) => setForm({ ...form, [k]: e?.target ? e.target.value : e });

  const handleSave = () => {
    if (!form.categoryName.trim() || form.baseRate === '' || Number(form.baseRate) < 0) {
      alert('Please fill in the Category Name and Base Rate.');
      return;
    }
    if (Number(form.maxOccupancy) < Number(form.baseOccupancy)) {
      alert('Max occupancy cannot be lower than base occupancy.');
      return;
    }
    if (types.some((t) => t.categoryName.toLowerCase() === form.categoryName.trim().toLowerCase() && t.id !== category?.id)) {
      alert(`A category called "${form.categoryName.trim()}" already exists.`);
      return;
    }
    // A new category always gets a fresh id (EMPTY carries a placeholder id from normalizeRoomType).
    saveRoomType(normalizeRoomType({ ...form, categoryName: form.categoryName.trim(), id: mode === 'create' ? newId('RT') : category.id }));
    onClose();
  };

  const counts = [0, 1, 2, 3, 4];
  const title = mode === 'create' ? 'Create Room Category' : mode === 'edit' ? 'Update Category' : 'View Category';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <fieldset disabled={readOnly} className="p-6 space-y-5 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Category Name *" className="md:col-span-2">
              <input className={inputCls} value={form.categoryName} onChange={set('categoryName')} placeholder="e.g. Studio Room" />
            </Field>
            <Field label="Category Type">
              <select className={inputCls} value={form.categoryType} onChange={set('categoryType')}>
                {CATEGORY_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Base Occupancy">
              <input type="number" min="1" className={inputCls} value={form.baseOccupancy} onChange={set('baseOccupancy')} />
            </Field>
            <Field label="Max Occupancy">
              <input type="number" min="1" className={inputCls} value={form.maxOccupancy} onChange={set('maxOccupancy')} />
            </Field>
            <Field label="Base Rate (₹) *">
              <input type="number" min="0" className={inputCls} value={form.baseRate} onChange={set('baseRate')} />
            </Field>
            <Field label="Priority">
              <input type="number" min="0" className={inputCls} value={form.priority} onChange={set('priority')} />
            </Field>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="No. of Extra Bed">
              <select className={inputCls} value={form.extraBeds} onChange={set('extraBeds')}>
                {counts.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <Field label="Cost of Extra Bed (₹)">
              <input type="number" min="0" className={inputCls} value={form.extraBedCost} onChange={set('extraBedCost')} />
            </Field>
            <Field label="Child">
              <select className={inputCls} value={form.children} onChange={set('children')}>
                {counts.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <Field label="Child's Cost (₹)">
              <input type="number" min="0" className={inputCls} value={form.childCost} onChange={set('childCost')} />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Room Count">
              <input className={inputCls} value={assigned.length} disabled title="Counted from Rooms List" />
              <p className="text-[11px] text-slate-400 mt-1">Counted from Rooms List.</p>
            </Field>
            <Field label="Status">
              <Toggle value={form.status} onChange={set('status')} disabled={readOnly} />
            </Field>
            <Field label="Meta Status">
              <Toggle value={form.metaStatus} onChange={set('metaStatus')} disabled={readOnly} />
            </Field>
          </div>

          <Field label="Room Numbers">
            {assigned.length ? (
              <div className="flex flex-wrap gap-2">
                {assigned.map((r) => (
                  <span key={r.id} className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded text-xs font-bold text-slate-700">{r.roomNumber}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">{category ? 'No rooms assigned yet. Add rooms in Rooms List.' : 'Save the category, then add its rooms in Rooms List.'}</p>
            )}
          </Field>

          <Field label="Category Description">
            <textarea rows={3} className={inputCls} value={form.description} onChange={set('description')} placeholder="Shown on the booking engine" />
          </Field>
        </fieldset>

        <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900">{readOnly ? 'Close' : 'Cancel'}</button>
          {!readOnly && (
            <button onClick={handleSave} className="px-6 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-900">
              {mode === 'create' ? 'Save Category' : 'Update Category'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
