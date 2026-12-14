import { useMemo, useState } from 'react';
import { Ban, CalendarDays, Plus, Trash2 } from 'lucide-react';
import { isoDate, logRateChange, newId, useActiveProperty, usePms } from '../../../store/pmsStore';

// Restriction rules for the selected hotel (pms_mlos is stored per hotel):
//   { id, type: 'MLOS' | 'Stop Sell', categoryId, categoryName, from, to, minNights, note, createdAt }
// Older saves without a `type` are kept as they are but not shown.
const isRule = (r) => r && (r.type === 'MLOS' || r.type === 'Stop Sell');
const empty = () => {
  const today = isoDate(new Date());
  return { type: 'MLOS', categoryId: 'ALL', from: today, to: today, minNights: 2, note: '' };
};

export default function MlosStopSell() {
  const { property } = useActiveProperty();
  const [types] = usePms('roomTypes');
  const [saved, setSaved] = usePms('mlos');
  const [form, setForm] = useState(empty);
  const rules = useMemo(() => (saved || []).filter(isRule).sort((a, b) => a.from.localeCompare(b.from)), [saved]);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { iso: isoDate(d), label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }) };
  });
  const catName = (id) => (id === 'ALL' ? 'All categories' : types.find((t) => t.id === id)?.categoryName || id);
  const rulesOn = (categoryId, day) =>
    rules.filter((r) => (r.categoryId === 'ALL' || r.categoryId === categoryId) && r.from <= day && day <= r.to);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addRule = (e) => {
    e.preventDefault();
    if (form.to < form.from) return alert('The end date must be on or after the start date.');
    const minNights = Math.max(1, Math.round(Number(form.minNights) || 1));
    const rule = {
      id: newId('RST'),
      type: form.type,
      categoryId: form.categoryId,
      categoryName: catName(form.categoryId),
      from: form.from,
      to: form.to,
      ...(form.type === 'MLOS' ? { minNights } : {}),
      note: form.note.trim(),
      createdAt: new Date().toISOString(),
    };
    setSaved((prev) => [rule, ...(prev || [])]);
    logRateChange(`${rule.type} added`, `${rule.categoryName}: ${rule.from} to ${rule.to}${rule.minNights ? `, min ${rule.minNights} nights` : ''}`);
    setForm(empty());
  };

  const removeRule = (rule) => {
    if (!window.confirm(`Remove this ${rule.type} rule for ${rule.categoryName} (${rule.from} to ${rule.to})?`)) return;
    setSaved((prev) => (prev || []).filter((r) => r.id !== rule.id));
    logRateChange(`${rule.type} removed`, `${rule.categoryName}: ${rule.from} to ${rule.to}`);
  };

  const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">MLOS & Stop Sell</h1>
        <p className="text-sm text-slate-500 mt-1">
          Minimum length of stay and stop-sell rules for {property?.name}. New front-desk reservations are checked against them.
        </p>
      </div>

      <form onSubmit={addRule} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <label className="text-xs font-bold text-slate-600">Rule
          <select value={form.type} onChange={set('type')} className={inputCls}>
            <option>MLOS</option>
            <option>Stop Sell</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600 md:col-span-2">Room category
          <select value={form.categoryId} onChange={set('categoryId')} className={inputCls}>
            <option value="ALL">All categories</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.categoryName}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">From
          <input type="date" required value={form.from} onChange={set('from')} className={inputCls} />
        </label>
        <label className="text-xs font-bold text-slate-600">To
          <input type="date" required value={form.to} onChange={set('to')} className={inputCls} />
        </label>
        {form.type === 'MLOS' ? (
          <label className="text-xs font-bold text-slate-600">Min. nights
            <input type="number" min="1" max="30" required value={form.minNights} onChange={set('minNights')} className={inputCls} />
          </label>
        ) : <div />}
        <label className="text-xs font-bold text-slate-600 md:col-span-5">Note (optional)
          <input value={form.note} onChange={set('note')} placeholder="e.g. Long weekend, renovation" className={inputCls} />
        </label>
        <button type="submit" className="flex items-center justify-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold">
          <Plus className="w-4 h-4 mr-1" /> Add rule
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#000082]" />
          <h2 className="text-sm font-bold text-slate-800">Next 14 days</h2>
          <span className="text-xs text-slate-400 ml-auto">Red = stop sell · number = minimum nights</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-2 text-left min-w-[180px]">Category</th>
                {days.map((d) => <th key={d.iso} className="p-2 text-center whitespace-nowrap">{d.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {types.map((t) => (
                <tr key={t.id}>
                  <td className="p-2 font-medium text-slate-800">{t.categoryName}</td>
                  {days.map((d) => {
                    const on = rulesOn(t.id, d.iso);
                    const stop = on.some((r) => r.type === 'Stop Sell');
                    const min = Math.max(0, ...on.filter((r) => r.type === 'MLOS').map((r) => r.minNights || 1));
                    return (
                      <td key={d.iso} className={`p-2 text-center ${stop ? 'bg-rose-100 text-rose-700 font-bold' : ''}`}>
                        {stop ? <Ban className="w-3.5 h-3.5 mx-auto" /> : min > 1 ? <span className="font-bold text-amber-700">{min}</span> : <span className="text-slate-300">-</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {types.length === 0 && <tr><td colSpan={15} className="p-6 text-center text-slate-400">No room categories in this hotel yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="p-3 text-left">Rule</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Dates</th>
              <th className="p-3 text-left">Min. nights</th>
              <th className="p-3 text-left">Note</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rules.map((r) => (
              <tr key={r.id}>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${r.type === 'Stop Sell' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>{r.type}</span>
                </td>
                <td className="p-3">{catName(r.categoryId)}</td>
                <td className="p-3 whitespace-nowrap">{r.from} to {r.to}</td>
                <td className="p-3">{r.type === 'MLOS' ? r.minNights : '-'}</td>
                <td className="p-3 text-slate-500">{r.note || '-'}</td>
                <td className="p-3 text-right">
                  <button onClick={() => removeRule(r)} title="Remove rule" className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {rules.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-400">No MLOS or stop-sell rules yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
