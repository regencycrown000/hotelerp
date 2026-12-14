import { useState } from 'react';
import { Calculator, Save } from 'lucide-react';
import { CHANNELS, datesBetween, getRate, isoDate, logRateChange, mergeRates, usePms } from '../../../store/pmsStore';
import { DataTable, Field, PageHeader, Panel, inputCls } from '../../../components/ui/FormKit';

const PERSONS = [1, 2, 3, 4];
const plus = (d, days) => { const x = new Date(`${d}T00:00:00`); x.setDate(x.getDate() + days); return isoDate(x); };

export default function OneClickRate() {
  const [types] = usePms('roomTypes');
  const [plans] = usePms('ratePlans');
  const [rates, setRates] = usePms('rates');
  const [config, setConfig] = usePms('oneClickConfig');
  const persons = config.persons || { 1: 2000, 2: 2000, 3: 2500, 4: 3000 };
  const formulas = config.formulas || {};
  const [result, setResult] = useState(null);
  const today = isoDate(new Date());
  const [range, setRange] = useState({ from: today, to: plus(today, 29) });
  const [channels, setChannels] = useState(Object.fromEntries(CHANNELS.map((c) => [c, true])));

  const typeOf = (plan) => types.find((t) => t.id === plan.roomTypeId);
  const activePlans = plans
    .filter((p) => p.status === 'Active' && typeOf(p))
    .sort((a, b) => typeOf(a).categoryName.localeCompare(typeOf(b).categoryName) || a.rateType.localeCompare(b.rateType));

  const setPerson = (n, v) => setConfig({ ...config, persons: { ...persons, [n]: Number(v) } });
  const setFormula = (planId, patch) => setConfig({ ...config, formulas: { ...formulas, [planId]: { op: '+', amount: 0, ...formulas[planId], ...patch } } });

  const calculate = () => {
    const rows = activePlans.map((p) => {
      const t = typeOf(p);
      const f = { op: '+', amount: 0, ...formulas[p.id] };
      const adj = (v) => Math.max(0, Math.round(Number(v) + (f.op === '-' ? -1 : 1) * Number(f.amount || 0)));
      const r = { id: p.id, room: t.categoryName, plan: p.rateType, maxOcc: t.maxOccupancy, extraBed: t.extraBedCost, child: t.childCost };
      PERSONS.forEach((n) => { r[`person${n}`] = n <= t.maxOccupancy ? adj(persons[n]) : null; });
      return r;
    });
    setResult(rows);
  };

  const save = () => {
    const chans = CHANNELS.filter((c) => channels[c]);
    if (!result?.length) return alert('Calculate the rates first.');
    if (!chans.length) return alert('Select at least one channel.');
    if (range.from > range.to) return alert('The start date must be on or before the end date.');
    const days = datesBetween(range.from, range.to);
    const patch = {};
    result.forEach((row) => {
      const t = types.find((x) => x.id === plans.find((p) => p.id === row.id)?.roomTypeId);
      patch[row.id] = {};
      chans.forEach((c) => {
        patch[row.id][c] = {};
        days.forEach((d) => {
          const cur = getRate(rates, row.id, c, d, t);
          patch[row.id][c][d] = { ...cur, person1: row.person1, person2: row.person2 ?? row.person1, person3: row.person3, person4: row.person4, extraBed: row.extraBed, child: row.child };
        });
      });
    });
    setRates(mergeRates(rates, patch));
    logRateChange('One click rates saved', `${result.length} plan(s), ${range.from} to ${range.to}, ${chans.join(', ')}`);
    alert(`Saved rates for ${result.length} plan(s) from ${range.from} to ${range.to}.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader title="One Click Rate" subtitle="Set occupancy rates once, adjust per room and meal plan, then push them to the Rates calendar." />

      <Panel title="Occupancy rates">
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {PERSONS.map((n) => (
            <Field key={n} label={`Person ${n} (₹)`}>
              <input type="number" min="0" className={inputCls} value={persons[n]} onChange={(e) => setPerson(n, e.target.value)} />
            </Field>
          ))}
        </div>
      </Panel>

      <Panel title="Formula per room and meal plan">
        <DataTable
          rows={activePlans}
          empty="No active rate plans. Create them on Room & Rate Plan."
          columns={[
            { key: 'room', label: 'Room', render: (p) => <span className="font-bold">{typeOf(p).categoryName}</span> },
            { key: 'plan', label: 'Meal Plan', render: (p) => p.rateType },
            {
              key: 'op', label: 'Add (+) / Subtract (−)', render: (p) => (
                <select aria-label={`Formula operator for ${typeOf(p).categoryName} ${p.rateType}`} className={`${inputCls} max-w-[140px]`} value={formulas[p.id]?.op || '+'} onChange={(e) => setFormula(p.id, { op: e.target.value })}>
                  <option value="+">Add (+)</option>
                  <option value="-">Subtract (−)</option>
                </select>
              ),
            },
            {
              key: 'amount', label: 'Amount (₹)', render: (p) => (
                <input aria-label={`Formula amount for ${typeOf(p).categoryName} ${p.rateType}`} type="number" min="0" className={`${inputCls} max-w-[140px]`} value={formulas[p.id]?.amount ?? 0} onChange={(e) => setFormula(p.id, { amount: Number(e.target.value) })} />
              ),
            },
          ]}
        />
        <div className="p-4 border-t border-slate-100">
          <button onClick={calculate} disabled={!activePlans.length} className="flex items-center px-4 py-2 bg-amber-500 text-white rounded text-sm font-bold hover:bg-amber-600 disabled:opacity-50">
            <Calculator className="w-4 h-4 mr-2" /> Calculate
          </button>
        </div>
      </Panel>

      {result && (
        <Panel title="Calculated rates">
          <DataTable
            rows={result}
            columns={[
              { key: 'room', label: 'Room', render: (r) => <span className="font-bold">{r.room}</span> },
              { key: 'plan', label: 'Meal Plan' },
              ...PERSONS.map((n) => ({ key: `person${n}`, label: `Person ${n}`, className: 'text-right', render: (r) => (r[`person${n}`] == null ? '—' : `₹${r[`person${n}`]}`) })),
              { key: 'extraBed', label: 'Extra Bed', className: 'text-right', render: (r) => `₹${r.extraBed}` },
              { key: 'child', label: 'Child', className: 'text-right', render: (r) => `₹${r.child}` },
            ]}
          />
          <div className="p-4 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="From"><input type="date" className={inputCls} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></Field>
              <Field label="To"><input type="date" className={inputCls} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></Field>
            </div>
            <div className="flex flex-wrap gap-4">
              {CHANNELS.map((c) => (
                <label key={c} className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={channels[c]} onChange={(e) => setChannels({ ...channels, [c]: e.target.checked })} /> {c}</label>
              ))}
            </div>
            <button onClick={save} className="flex items-center px-4 py-2 bg-[#000082] text-white rounded text-sm font-bold hover:bg-blue-900">
              <Save className="w-4 h-4 mr-2" /> Save to Rates
            </button>
          </div>
        </Panel>
      )}
    </div>
  );
}
