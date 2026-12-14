import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { logRateChange, newId, usePms } from '../../../store/pmsStore';
import { DataTable, Field, PageHeader, Panel, inputCls } from '../../../components/ui/FormKit';

const CATEGORIES = ['Basic Deal', 'Early Bird', 'Last Minute', 'Long Stay', 'Day-of-week', 'Festive Offer'];
const SEGMENTS = ['All Users', 'Logged-in Users', 'Mobile App Users', 'Corporate', 'Loyalty Members'];
const REFUND = ['Refundable', 'Non-Refundable', 'Both'];

const blank = () => ({
  channel: 'GOMMT', category: 'Basic Deal', title: '',
  stayFrom: '', stayTo: '', bookFrom: '', bookTo: '',
  valueType: '%', value: '', segment: 'All Users', mlos: 1, refundType: 'Both', payAtHotel: false,
  minCutoff: 0, maxCutoff: 365, blackout: [], blackoutInput: '', ratePlanIds: [],
});

export default function OtaDiscounts() {
  const [offers, setOffers] = usePms('otaDiscounts');
  const [plans] = usePms('ratePlans');
  const [types] = usePms('roomTypes');
  const [form, setForm] = useState(blank);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const planLabel = (id) => {
    const p = plans.find((x) => x.id === id);
    const t = p && types.find((x) => x.id === p.roomTypeId);
    return p && t ? `${t.categoryName} – ${p.rateType}` : null;
  };

  const addBlackout = () => {
    if (!form.blackoutInput || form.blackout.includes(form.blackoutInput)) return;
    setForm({ ...form, blackout: [...form.blackout, form.blackoutInput].sort(), blackoutInput: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return alert('Enter an offer name.');
    if (!form.stayFrom || !form.stayTo || form.stayFrom > form.stayTo) return alert('Enter a valid stay date range.');
    if (!form.bookFrom || !form.bookTo || form.bookFrom > form.bookTo) return alert('Enter a valid booking date range.');
    if (!(Number(form.value) > 0)) return alert('Enter the discount value.');
    if (form.valueType === '%' && Number(form.value) > 100) return alert('A percentage discount cannot exceed 100%.');
    if (Number(form.minCutoff) > Number(form.maxCutoff)) return alert('Min cut-off cannot be more than max cut-off.');
    const { blackoutInput, ...rest } = form;
    const entry = { ...rest, id: newId('OTA'), title: form.title.trim(), status: 'Active', createdAt: new Date().toISOString() };
    setOffers([entry, ...offers]);
    logRateChange('OTA discount created', `${form.channel} ${form.category}: ${entry.title}`);
    setForm(blank());
  };

  const toggle = (o) => setOffers(offers.map((x) => (x.id === o.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x)));
  const remove = (o) => {
    if (!window.confirm(`Delete "${o.title}"?`)) return;
    setOffers(offers.filter((x) => x.id !== o.id));
    logRateChange('OTA discount deleted', o.title);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader title="OTA Discounts" subtitle="Promotions pushed to GOMMT (MakeMyTrip / Goibibo)." />

      <Panel title="Create offer">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Offer category"><select className={inputCls} value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Offer name *" className="md:col-span-2"><input className={inputCls} value={form.title} onChange={set('title')} placeholder="e.g. Winter Basic Deal" /></Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Stay from *"><input type="date" className={inputCls} value={form.stayFrom} onChange={set('stayFrom')} /></Field>
            <Field label="Stay to *"><input type="date" className={inputCls} value={form.stayTo} onChange={set('stayTo')} /></Field>
            <Field label="Booking from *"><input type="date" className={inputCls} value={form.bookFrom} onChange={set('bookFrom')} /></Field>
            <Field label="Booking to *"><input type="date" className={inputCls} value={form.bookTo} onChange={set('bookTo')} /></Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Value type"><select className={inputCls} value={form.valueType} onChange={set('valueType')}><option value="%">Percentage (%)</option><option value="Fixed">Fixed (₹)</option></select></Field>
            <Field label="Value *"><input type="number" min="0" className={inputCls} value={form.value} onChange={set('value')} /></Field>
            <Field label="Segment"><select className={inputCls} value={form.segment} onChange={set('segment')}>{SEGMENTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="MLOS (min. nights)"><input type="number" min="1" className={inputCls} value={form.mlos} onChange={set('mlos')} /></Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Refund type"><select className={inputCls} value={form.refundType} onChange={set('refundType')}>{REFUND.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Min cut-off (days before arrival)"><input type="number" min="0" className={inputCls} value={form.minCutoff} onChange={set('minCutoff')} /></Field>
            <Field label="Max cut-off (days before arrival)"><input type="number" min="0" className={inputCls} value={form.maxCutoff} onChange={set('maxCutoff')} /></Field>
            <Field label="Pay@Hotel">
              <label className="flex items-center gap-2 py-2 text-sm"><input type="checkbox" checked={form.payAtHotel} onChange={set('payAtHotel')} /> Allow pay at hotel</label>
            </Field>
          </div>
          <Field label="Blackout dates">
            <div className="flex gap-2 max-w-sm">
              <input type="date" className={inputCls} value={form.blackoutInput} onChange={set('blackoutInput')} />
              <button type="button" onClick={addBlackout} className="px-3 bg-slate-800 text-white rounded text-sm font-bold" aria-label="Add blackout date"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {form.blackout.map((d) => (
                <span key={d} className="flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs font-bold">
                  {d}
                  <button type="button" onClick={() => setForm({ ...form, blackout: form.blackout.filter((x) => x !== d) })} aria-label={`Remove ${d}`}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </Field>
          <Field label="Rate plans" hint="None selected = all rate plans">
            <div className="flex flex-wrap gap-3 py-1">
              {plans.map((p) => planLabel(p.id) && (
                <label key={p.id} className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" checked={form.ratePlanIds.includes(p.id)} onChange={(e) => setForm({ ...form, ratePlanIds: e.target.checked ? [...form.ratePlanIds, p.id] : form.ratePlanIds.filter((x) => x !== p.id) })} />
                  {planLabel(p.id)}
                </label>
              ))}
            </div>
          </Field>
          <button type="submit" className="px-5 py-2 bg-[#000082] text-white rounded-md text-sm font-bold hover:bg-blue-900">Save Offer</button>
        </form>
      </Panel>

      <Panel title="Added offers">
        <DataTable
          rows={offers}
          empty="No OTA offers yet."
          columns={[
            { key: 'title', label: 'Offer', render: (o) => <><div className="font-bold">{o.title}</div><div className="text-xs text-slate-500">{o.channel} · {o.category}</div></> },
            { key: 'stay', label: 'Stay', render: (o) => `${o.stayFrom} → ${o.stayTo}` },
            { key: 'book', label: 'Booking', render: (o) => `${o.bookFrom} → ${o.bookTo}` },
            { key: 'value', label: 'Value', render: (o) => (o.valueType === '%' ? `${o.value}%` : `₹${o.value}`) },
            { key: 'segment', label: 'Segment' },
            { key: 'mlos', label: 'MLOS' },
            { key: 'refundType', label: 'Refund' },
            { key: 'pay', label: 'Pay@Hotel', render: (o) => (o.payAtHotel ? 'Yes' : 'No') },
            { key: 'cut', label: 'Cut-off', render: (o) => `${o.minCutoff}–${o.maxCutoff} d` },
            { key: 'blackout', label: 'Blackout', render: (o) => o.blackout.length || '—' },
            { key: 'plans', label: 'Plans', render: (o) => (o.ratePlanIds.length ? o.ratePlanIds.map(planLabel).filter(Boolean).join(', ') : 'All') },
            { key: 'status', label: 'Status', render: (o) => <button onClick={() => toggle(o)} className={`px-2 py-0.5 rounded text-xs font-bold border ${o.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{o.status}</button> },
            { key: 'act', label: '', render: (o) => <button onClick={() => remove(o)} className="text-rose-500" title="Delete"><Trash2 className="w-4 h-4" /></button> },
          ]}
        />
      </Panel>
    </div>
  );
}
