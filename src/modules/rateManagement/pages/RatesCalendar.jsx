import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import {
  CHANNELS, dateRange, datesBetween, getRate, isoDate, logRateChange, mergeRates, usePms,
} from '../../../store/pmsStore';

const DAYS = 14;
const ROWS = [
  { key: 'person1', label: 'Person 1' },
  { key: 'person2', label: 'Person 2' },
  { key: 'extraBed', label: 'Extra Bed' },
  { key: 'child', label: 'Children' },
  { key: 'stopSell', label: 'StopSell' },
];

const round = (n) => Math.max(0, Math.round(n));

// Linked rule maths: Flat or %, added or subtracted.
export function applyAdjustment(value, mode, op, amount) {
  const amt = Number(amount) || 0;
  const delta = mode === '%' ? (Number(value) * amt) / 100 : amt;
  return round(op === '-' ? Number(value) - delta : Number(value) + delta);
}

function Modal({ title, onClose, children, onSubmit, submitLabel = 'Save Rates' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="bg-white rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close"><X className="w-4 h-4 text-slate-400" /></button>
        </div>
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">{children}</div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-600">Cancel</button>
          <button type="submit" className="px-5 py-2 bg-[#000082] text-white rounded text-sm font-bold">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

const inp = 'w-full border border-slate-300 rounded px-3 py-1.5 text-sm';
const Lbl = ({ children, htmlFor }) => <label htmlFor={htmlFor} className="block text-xs font-bold text-slate-700 mb-1">{children}</label>;

export default function RatesCalendar() {
  const navigate = useNavigate();
  const [types] = usePms('roomTypes');
  const [plans] = usePms('ratePlans');
  const [seasons] = usePms('seasons');
  const [rates, setRates] = usePms('rates');
  const [linkedRates] = usePms('linkedRates');

  const activeTypes = types.filter((t) => t.status === 'Active');
  const [roomTypeIdState, setRoomTypeId] = useState('');
  const roomTypeId = types.some((t) => t.id === roomTypeIdState) ? roomTypeIdState : (activeTypes[0]?.id || types[0]?.id || '');
  const typePlans = plans.filter((p) => p.roomTypeId === roomTypeId);
  const [planIdState, setPlanId] = useState('');
  const planId = typePlans.some((p) => p.id === planIdState) ? planIdState : typePlans[0]?.id || '';
  const [startDate, setStartDate] = useState(isoDate(new Date()));
  const [modal, setModal] = useState(null);

  const type = types.find((t) => t.id === roomTypeId);
  const plan = plans.find((p) => p.id === planId);
  const dates = useMemo(() => dateRange(startDate, DAYS), [startDate]);
  const endDate = dates[dates.length - 1];

  const updateCell = (channel, date, key, value) => {
    const row = { ...getRate(rates, planId, channel, date, type), [key]: key === 'stopSell' ? value : round(value) };
    setRates(mergeRates(rates, { [planId]: { [channel]: { [date]: row } } }));
  };

  // ----- bulk actions -----
  const openRangeModal = (kind) => setModal({
    kind, from: startDate, to: endDate, seasonId: seasons.find((s) => s.status === 'Active')?.id || '',
    person1: type?.baseRate ?? 0, person2: type?.baseRate ?? 0, extraBed: type?.extraBedCost ?? 0, child: type?.childCost ?? 0,
    channels: Object.fromEntries(CHANNELS.map((c) => [c, true])), op: '+', mode: '%', amount: 10,
  });

  const selectedChannels = () => CHANNELS.filter((c) => modal.channels[c]);

  const submitRange = () => {
    if (!planId) return alert('Select a room and meal plan first.');
    if (modal.from > modal.to) return alert('The start date must be on or before the end date.');
    const chans = selectedChannels();
    if (!chans.length) return alert('Select at least one channel.');
    const season = seasons.find((s) => s.id === modal.seasonId);
    if (modal.kind === 'season' && !season) return alert('Select a season. Create one on the Rate Season page.');

    const patch = { [planId]: {} };
    chans.forEach((c) => {
      patch[planId][c] = {};
      datesBetween(modal.from, modal.to).forEach((d) => {
        const current = getRate(rates, planId, c, d, type);
        patch[planId][c][d] = modal.kind === 'adjust'
          ? {
            ...current,
            person1: applyAdjustment(current.person1, modal.mode, modal.op, modal.amount),
            person2: applyAdjustment(current.person2, modal.mode, modal.op, modal.amount),
          }
          : {
            ...current,
            person1: round(modal.person1), person2: round(modal.person2), extraBed: round(modal.extraBed), child: round(modal.child),
            ...(season ? { season: season.name } : {}),
          };
      });
    });
    setRates(mergeRates(rates, patch));
    const what = modal.kind === 'season' ? `Season rates (${season.name})` : modal.kind === 'adjust' ? `Rates ${modal.op}${modal.amount}${modal.mode === '%' ? '%' : ' ₹'}` : 'Bulk rates';
    logRateChange(what, `${type.categoryName} ${plan.rateType}, ${modal.from} to ${modal.to}, ${chans.join(', ')}`);
    setModal(null);
  };

  const submitLinked = () => {
    const rules = linkedRates.filter((r) => r.status !== 'Inactive');
    if (!rules.length) {
      alert('No linked rates set up yet. Add them on the Linked Rates page.');
      return;
    }
    const days = datesBetween(modal.from, modal.to);
    const patch = {};
    let applied = 0;
    rules.forEach((rule) => {
      const src = plans.find((p) => p.id === rule.sourcePlanId);
      const dst = plans.find((p) => p.id === rule.linkedPlanId);
      if (!src || !dst) return;
      const srcType = types.find((t) => t.id === src.roomTypeId);
      const dstType = types.find((t) => t.id === dst.roomTypeId);
      patch[dst.id] = patch[dst.id] || {};
      CHANNELS.forEach((c) => {
        patch[dst.id][c] = patch[dst.id][c] || {};
        days.forEach((d) => {
          const s = getRate(rates, src.id, c, d, srcType);
          const existing = getRate(rates, dst.id, c, d, dstType);
          patch[dst.id][c][d] = {
            ...existing,
            person1: applyAdjustment(s.person1, rule.mode, rule.op, rule.guestAmount),
            person2: applyAdjustment(s.person2, rule.mode, rule.op, rule.guestAmount),
            extraBed: applyAdjustment(s.extraBed, rule.mode, rule.op, rule.extraAdultAmount),
            child: applyAdjustment(s.child, rule.mode, rule.op, rule.extraChildAmount),
          };
        });
      });
      applied++;
    });
    setRates(mergeRates(rates, patch));
    logRateChange('Linked rates updated', `${applied} rule(s), ${modal.from} to ${modal.to}`);
    setModal(null);
    alert(`Updated ${applied} linked rate plan(s) from ${modal.from} to ${modal.to}.`);
  };

  const downloadCsv = () => {
    if (!planId) return;
    const header = ['Channel', 'Row', ...dates];
    const lines = [header];
    CHANNELS.forEach((c) => ROWS.forEach((r) => lines.push([c, r.label, ...dates.map((d) => getRate(rates, planId, c, d, type)[r.key])])));
    const csv = lines.map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `rates-${type?.categoryName}-${plan?.rateType}-${startDate}.csv`.replace(/\s+/g, '_');
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const channelChecks = () => (
    <div>
      <span className="block text-xs font-bold text-slate-700 mb-1">Channels</span>
      <div className="flex flex-wrap gap-3">
        {CHANNELS.map((c) => (
          <label key={c} className="flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={modal.channels[c]} onChange={(e) => setModal({ ...modal, channels: { ...modal.channels, [c]: e.target.checked } })} /> {c}
          </label>
        ))}
      </div>
    </div>
  );

  const dateFields = () => (
    <div className="grid grid-cols-2 gap-3">
      <label className="block"><span className="block text-xs font-bold text-slate-700 mb-1">From</span><input type="date" className={inp} value={modal.from} onChange={(e) => setModal({ ...modal, from: e.target.value })} /></label>
      <label className="block"><span className="block text-xs font-bold text-slate-700 mb-1">To</span><input type="date" className={inp} value={modal.to} onChange={(e) => setModal({ ...modal, to: e.target.value })} /></label>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Channel Manager Rates</h1>
          <p className="text-sm text-slate-500 mt-1">Daily pricing for your Booking Engine and OTAs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={downloadCsv} disabled={!planId} className="px-3 py-1.5 bg-orange-400 text-white text-xs font-bold rounded shadow-sm hover:bg-orange-500 disabled:opacity-50">Download Rates</button>
          <button onClick={() => navigate('/rate-management/one-click')} className="px-3 py-1.5 bg-amber-400 text-white text-xs font-bold rounded shadow-sm hover:bg-amber-500">Update One Click Rates</button>
          <button onClick={() => openRangeModal('season')} disabled={!planId} className="px-3 py-1.5 bg-teal-400 text-white text-xs font-bold rounded shadow-sm hover:bg-teal-500 disabled:opacity-50">Update Season Rates</button>
          <button onClick={() => openRangeModal('bulk')} disabled={!planId} className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded shadow-sm hover:bg-green-600 disabled:opacity-50">Update Bulk Rates</button>
          <button onClick={() => openRangeModal('adjust')} disabled={!planId} className="px-3 py-1.5 bg-rose-400 text-white text-xs font-bold rounded shadow-sm hover:bg-rose-500 disabled:opacity-50">Increase/Decrease</button>
          <button onClick={() => openRangeModal('linked')} className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-bold rounded shadow-sm hover:bg-indigo-600">Update Linked Rates</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Lbl htmlFor="rates-room">Select Room</Lbl>
            <select id="rates-room" value={roomTypeId} onChange={(e) => setRoomTypeId(e.target.value)} className={inp}>
              {types.length === 0 && <option value="">No room types yet</option>}
              {types.map((t) => <option key={t.id} value={t.id}>{t.categoryName}{t.status !== 'Active' ? ' (inactive)' : ''}</option>)}
            </select>
          </div>
          <div>
            <Lbl htmlFor="rates-plan">Meal Plan</Lbl>
            <select id="rates-plan" value={planId} onChange={(e) => setPlanId(e.target.value)} className={inp} disabled={!typePlans.length}>
              {typePlans.length === 0 && <option value="">No rate plans for this room</option>}
              {typePlans.map((p) => <option key={p.id} value={p.id}>{p.rateType}</option>)}
            </select>
          </div>
          <div>
            <Lbl htmlFor="rates-from">From Date</Lbl>
            <input id="rates-from" type="date" value={startDate} onChange={(e) => e.target.value && setStartDate(e.target.value)} className={inp} />
          </div>
        </div>

        {!planId ? (
          <div className="p-16 text-center text-sm text-slate-500">
            {types.length ? 'This room has no rate plans. Create one on Room & Rate Plan.' : 'Create a room type first.'}
          </div>
        ) : (
          <div className="p-4 space-y-8 overflow-x-auto">
            {CHANNELS.map((channel) => (
              <div key={channel} className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <div className="bg-slate-200 p-2 border-b border-slate-300 text-sm font-bold text-slate-700">
                  {channel}'s rate of <span className="underline">{type?.categoryName}</span> on {plan?.rateType}
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className="bg-[#000082] text-white text-left p-3 font-bold sticky left-0 z-10 min-w-[110px]">Occupancy</th>
                        {dates.map((d) => {
                          const dt = new Date(`${d}T00:00:00`);
                          return (
                            <th key={d} className="bg-green-500 text-white border-r border-green-600 min-w-[84px] p-2 text-center">
                              <div className="text-[11px] font-bold">{dt.getDate()}</div>
                              <div className="text-[10px] uppercase">{dt.toLocaleDateString('en-US', { month: 'short' })}</div>
                              <div className="text-[10px] uppercase">{dt.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {ROWS.map((row) => (
                        <tr key={row.key} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-700 border-r border-slate-200 sticky left-0 bg-white z-10">{row.label}</td>
                          {dates.map((d) => {
                            const r = getRate(rates, planId, channel, d, type);
                            return (
                              <td key={d} className={`border-r border-slate-100 p-1 text-center ${r.stopSell ? 'bg-rose-50' : ''}`} title={r.season ? `Season: ${r.season}` : undefined}>
                                {row.key === 'stopSell' ? (
                                  <input type="checkbox" checked={!!r.stopSell} onChange={(e) => updateCell(channel, d, 'stopSell', e.target.checked)} aria-label={`Stop sell ${channel} ${d}`} />
                                ) : (
                                  <input
                                    key={`${planId}-${channel}-${d}-${r[row.key]}`}
                                    type="number"
                                    min="0"
                                    defaultValue={r[row.key]}
                                    onBlur={(e) => Number(e.target.value) !== Number(r[row.key]) && updateCell(channel, d, row.key, e.target.value)}
                                    className="w-full text-center py-1 text-xs border border-transparent hover:border-slate-300 focus:border-[#000082] rounded focus:outline-none"
                                  />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (modal.kind === 'season' || modal.kind === 'bulk') && (
        <Modal title={modal.kind === 'season' ? 'Update Season Rates' : 'Update Bulk Rates'} onClose={() => setModal(null)} onSubmit={submitRange}>
          <p className="text-xs text-slate-500">{type?.categoryName} · {plan?.rateType}</p>
          {modal.kind === 'season' && (
            <div>
              <Lbl htmlFor="season-pick">Season</Lbl>
              <select id="season-pick" className={inp} value={modal.seasonId} onChange={(e) => setModal({ ...modal, seasonId: e.target.value })}>
                <option value="">-- Select season --</option>
                {seasons.filter((s) => s.status === 'Active').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          {dateFields()}
          <div className="grid grid-cols-2 gap-3">
            {[['person1', 'Person 1'], ['person2', 'Person 2'], ['extraBed', 'Extra Bed'], ['child', 'Children']].map(([k, l]) => (
              <label key={k} className="block"><span className="block text-xs font-bold text-slate-700 mb-1">{l} (₹)</span><input type="number" min="0" className={inp} value={modal[k]} onChange={(e) => setModal({ ...modal, [k]: e.target.value })} /></label>
            ))}
          </div>
          {channelChecks()}
        </Modal>
      )}

      {modal?.kind === 'adjust' && (
        <Modal title="Increase / Decrease Rates" onClose={() => setModal(null)} onSubmit={submitRange} submitLabel="Apply">
          <p className="text-xs text-slate-500">{type?.categoryName} · {plan?.rateType} · Person 1 and Person 2 rates</p>
          {dateFields()}
          <div className="grid grid-cols-3 gap-3">
            <label className="block"><span className="block text-xs font-bold text-slate-700 mb-1">Action</span><select className={inp} value={modal.op} onChange={(e) => setModal({ ...modal, op: e.target.value })}><option value="+">Increase (+)</option><option value="-">Decrease (−)</option></select></label>
            <label className="block"><span className="block text-xs font-bold text-slate-700 mb-1">By</span><select className={inp} value={modal.mode} onChange={(e) => setModal({ ...modal, mode: e.target.value })}><option value="%">Percent (%)</option><option value="Flat">Flat (₹)</option></select></label>
            <label className="block"><span className="block text-xs font-bold text-slate-700 mb-1">Amount</span><input type="number" min="0" className={inp} value={modal.amount} onChange={(e) => setModal({ ...modal, amount: e.target.value })} /></label>
          </div>
          {channelChecks()}
        </Modal>
      )}

      {modal?.kind === 'linked' && (
        <Modal title="Update Linked Rates" onClose={() => setModal(null)} onSubmit={submitLinked} submitLabel="Update Linked Rates">
          <p className="text-sm text-slate-600">Recalculates every active linked rate plan from its source plan on all channels, using the rules on the Linked Rates page.</p>
          <p className="text-xs text-slate-500">{linkedRates.filter((r) => r.status !== 'Inactive').length} active rule(s).</p>
          {dateFields()}
        </Modal>
      )}
    </div>
  );
}
