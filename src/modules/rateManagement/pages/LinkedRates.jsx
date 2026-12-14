import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { logRateChange, newId, usePms } from '../../../store/pmsStore';
import { DataTable, Field, PageHeader, Panel, inputCls } from '../../../components/ui/FormKit';

const blank = { linkedPlanId: '', sourcePlanId: '', mode: 'Flat', op: '+', guestAmount: 0, extraAdultAmount: 0, extraChildAmount: 0 };

// A linked plan's rates follow its source plan: e.g. CP = EP + ₹300 per guest.
// "Update Linked Rates" on the Rates page applies these rules.
export default function LinkedRates() {
  const [links, setLinks] = usePms('linkedRates');
  const [plans] = usePms('ratePlans');
  const [types] = usePms('roomTypes');
  const [form, setForm] = useState(blank);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const label = (id) => {
    const p = plans.find((x) => x.id === id);
    const t = p && types.find((x) => x.id === p.roomTypeId);
    return p && t ? `${t.categoryName} – ${p.rateType}` : '(deleted plan)';
  };
  const options = plans.filter((p) => types.some((t) => t.id === p.roomTypeId));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.linkedPlanId || !form.sourcePlanId) return alert('Choose both the linked plan and the source plan.');
    if (form.linkedPlanId === form.sourcePlanId) return alert('A plan cannot be linked to itself.');
    if (links.some((l) => l.linkedPlanId === form.linkedPlanId)) return alert(`${label(form.linkedPlanId)} is already linked. Delete that link first.`);
    // Block cycles (A follows B while B follows A).
    let cur = form.sourcePlanId;
    for (let i = 0; i < links.length + 1; i++) {
      const next = links.find((l) => l.linkedPlanId === cur);
      if (!next) break;
      if (next.sourcePlanId === form.linkedPlanId) return alert('That would create a loop of linked plans.');
      cur = next.sourcePlanId;
    }
    const entry = {
      ...form, id: newId('LR'), status: 'Active',
      guestAmount: Number(form.guestAmount), extraAdultAmount: Number(form.extraAdultAmount), extraChildAmount: Number(form.extraChildAmount),
    };
    setLinks([...links, entry]);
    logRateChange('Linked rate created', `${label(entry.linkedPlanId)} = ${label(entry.sourcePlanId)} ${entry.op} ${entry.guestAmount}${entry.mode === '%' ? '%' : ''}`);
    setForm(blank);
  };

  const toggle = (l) => setLinks(links.map((x) => (x.id === l.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x)));
  const remove = (l) => {
    if (!window.confirm(`Remove the link for ${label(l.linkedPlanId)}?`)) return;
    setLinks(links.filter((x) => x.id !== l.id));
    logRateChange('Linked rate deleted', label(l.linkedPlanId));
  };

  const amt = (l, v) => (l.mode === '%' ? `${l.op}${v}%` : `${l.op}₹${v}`);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader title="Linked Rates" subtitle="Make one rate plan follow another. Apply with “Update Linked Rates” on the Rates page." />

      <Panel title="Link a rate plan">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Linked plan (follows) *">
              <select className={inputCls} value={form.linkedPlanId} onChange={set('linkedPlanId')}>
                <option value="">-- Select --</option>
                {options.map((p) => <option key={p.id} value={p.id}>{label(p.id)}</option>)}
              </select>
            </Field>
            <Field label="Source plan *">
              <select className={inputCls} value={form.sourcePlanId} onChange={set('sourcePlanId')}>
                <option value="">-- Select --</option>
                {options.map((p) => <option key={p.id} value={p.id}>{label(p.id)}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Field label="Flat / %"><select className={inputCls} value={form.mode} onChange={set('mode')}><option value="Flat">Flat (₹)</option><option value="%">Percent (%)</option></select></Field>
            <Field label="+ / −"><select className={inputCls} value={form.op} onChange={set('op')}><option value="+">Add (+)</option><option value="-">Subtract (−)</option></select></Field>
            <Field label="Guest amount"><input type="number" min="0" className={inputCls} value={form.guestAmount} onChange={set('guestAmount')} /></Field>
            <Field label="Extra adult amount"><input type="number" min="0" className={inputCls} value={form.extraAdultAmount} onChange={set('extraAdultAmount')} /></Field>
            <Field label="Extra child amount"><input type="number" min="0" className={inputCls} value={form.extraChildAmount} onChange={set('extraChildAmount')} /></Field>
          </div>
          <button type="submit" disabled={options.length < 2} className="px-5 py-2 bg-[#000082] text-white rounded-md text-sm font-bold hover:bg-blue-900 disabled:opacity-50">Save Link</button>
          {options.length < 2 && <p className="text-xs text-slate-500">You need at least two rate plans (e.g. EP and CP) to link them.</p>}
        </form>
      </Panel>

      <Panel title="Linked plans">
        <DataTable
          rows={links}
          empty="No linked plans yet."
          columns={[
            { key: 'linked', label: 'Linked Plan', render: (l) => <span className="font-bold">{label(l.linkedPlanId)}</span> },
            { key: 'source', label: 'Source Plan', render: (l) => label(l.sourcePlanId) },
            { key: 'mode', label: 'Flat / %' },
            { key: 'op', label: '+ / −', render: (l) => (l.op === '-' ? '−' : '+') },
            { key: 'g', label: 'Guest', render: (l) => amt(l, l.guestAmount) },
            { key: 'a', label: 'Extra Adult', render: (l) => amt(l, l.extraAdultAmount) },
            { key: 'c', label: 'Extra Child', render: (l) => amt(l, l.extraChildAmount) },
            { key: 'status', label: 'Status', render: (l) => <button onClick={() => toggle(l)} className={`px-2 py-0.5 rounded text-xs font-bold border ${l.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{l.status}</button> },
            { key: 'act', label: '', render: (l) => <button onClick={() => remove(l)} className="text-rose-500" title="Delete"><Trash2 className="w-4 h-4" /></button> },
          ]}
        />
      </Panel>
    </div>
  );
}
