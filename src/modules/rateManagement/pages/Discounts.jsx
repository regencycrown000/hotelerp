import { useState } from 'react';
import { Info, Trash2 } from 'lucide-react';
import { newId, logRateChange, usePms } from '../../../store/pmsStore';
import { DataTable, Field, PageHeader, Panel, WeekdayPicker, allWeekdays, inputCls, weekdaysText } from '../../../components/ui/FormKit';

const TARGETS = ['Booking Engine', 'Google Hotel Ads'];

// Each tab adds its own rule field on top of the common ones.
const TABS = {
  'SEASONAL OFFER': { help: 'A discount for stays within a date range.' },
  'COUPON CODE': { help: 'Applied when the guest enters the code on the booking engine.', extra: { key: 'couponCode', label: 'Coupon Code *', type: 'text', required: true } },
  'LOYALTY PROGRAM': { help: 'For returning guests.', extra: { key: 'minPastStays', label: 'Min. previous stays', type: 'number', def: 1 } },
  'EARLY BIRD': { help: 'Booked well before arrival.', extra: { key: 'minDaysBefore', label: 'Book at least (days before arrival)', type: 'number', def: 30 } },
  'LAST MINUTE': { help: 'Booked close to arrival.', extra: { key: 'maxDaysBefore', label: 'Book within (days of arrival)', type: 'number', def: 3 } },
  'LIMITED OFFER': { help: 'Only for the first N bookings.', extra: { key: 'maxBookings', label: 'Max. bookings', type: 'number', def: 10 } },
  'BULK BOOKING': { help: 'Several rooms in one booking.', extra: { key: 'minRooms', label: 'Min. rooms per booking', type: 'number', def: 3 } },
  'LONG STAY': { help: 'Stays of several nights.', extra: { key: 'minNights', label: 'Min. nights', type: 'number', def: 5 } },
  MEALS: { help: 'Discount on a meal plan.', extra: { key: 'mealPlan', label: 'Meal plan', type: 'select', options: ['CP', 'MAP', 'AP'], def: 'CP' } },
  'SPECIAL USER': { help: 'For a named group of guests (e.g. corporate).', extra: { key: 'userGroup', label: 'User group / email domain *', type: 'text', required: true } },
};
const TAB_NAMES = [...Object.keys(TABS), 'SETTINGS'];

const blankForm = (tab) => ({
  targets: { 'Booking Engine': true, 'Google Hotel Ads': false },
  title: '', startDate: '', endDate: '', days: allWeekdays(), roomTypeIds: [],
  valueType: '%', value: '',
  ...(TABS[tab]?.extra ? { [TABS[tab].extra.key]: TABS[tab].extra.def ?? '' } : {}),
});

export default function Discounts() {
  const [activeTab, setActiveTab] = useState('SEASONAL OFFER');
  const [discounts, setDiscounts] = usePms('discounts');
  const [settings, setSettings] = usePms('discountSettings');
  const [types] = usePms('roomTypes');
  const [form, setForm] = useState(() => blankForm('SEASONAL OFFER'));

  const switchTab = (tab) => { setActiveTab(tab); setForm(blankForm(tab)); };
  const tabDef = TABS[activeTab];
  const extra = tabDef?.extra;

  const handleSubmit = (e) => {
    e.preventDefault();
    const targets = TARGETS.filter((t) => form.targets[t]);
    if (!form.title.trim()) return alert('Enter a title.');
    if (!targets.length) return alert('Choose Booking Engine and/or Google Hotel Ads.');
    if (!form.startDate || !form.endDate || form.startDate > form.endDate) return alert('Enter a valid start and end date.');
    if (!(Number(form.value) > 0)) return alert('Enter a discount value.');
    if (form.valueType === '%' && Number(form.value) > 100) return alert('A percentage discount cannot exceed 100%.');
    if (extra?.required && !String(form[extra.key] || '').trim()) return alert(`Enter ${extra.label.replace(' *', '').toLowerCase()}.`);
    if (!Object.values(form.days).some(Boolean)) return alert('Select at least one weekday.');
    const entry = { ...form, id: newId('DS'), kind: activeTab, targets, title: form.title.trim(), status: 'Active', createdAt: new Date().toISOString() };
    setDiscounts([entry, ...discounts]);
    logRateChange('Discount created', `${activeTab}: ${entry.title}`);
    setForm(blankForm(activeTab));
  };

  const toggle = (d) => setDiscounts(discounts.map((x) => (x.id === d.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x)));
  const remove = (d) => {
    if (!window.confirm(`Delete "${d.title}"?`)) return;
    setDiscounts(discounts.filter((x) => x.id !== d.id));
    logRateChange('Discount deleted', `${d.kind}: ${d.title}`);
  };

  const typeNames = (ids) => (ids?.length ? ids.map((id) => types.find((t) => t.id === id)?.categoryName).filter(Boolean).join(', ') : 'All rooms');
  const rows = discounts.filter((d) => d.kind === activeTab);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader title="Discounts & Promotions" subtitle="Promotional rules for the Booking Engine and Google Hotel Ads." />

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 flex overflow-x-auto no-scrollbar" role="tablist">
          {TAB_NAMES.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => switchTab(tab)}
              className={`px-4 py-3 text-xs font-bold whitespace-nowrap ${activeTab === tab ? 'border-b-2 border-[#000082] text-[#000082] bg-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {tab}
              {TABS[tab] && <span className="ml-1.5 text-[10px] text-slate-400">({discounts.filter((d) => d.kind === tab).length})</span>}
            </button>
          ))}
        </div>

        {activeTab === 'SETTINGS' ? (
          <div className="p-6 space-y-4 max-w-xl">
            {[
              ['showOnBookingEngine', 'Show discounts on the Booking Engine'],
              ['showOnGoogle', 'Send discounts to Google Hotel Ads'],
              ['allowStacking', 'Allow more than one discount on a booking'],
            ].map(([k, l]) => (
              <label key={k} className="flex items-center gap-3 text-sm text-slate-700">
                <input type="checkbox" checked={settings[k] ?? k !== 'allowStacking'} onChange={(e) => setSettings({ ...settings, [k]: e.target.checked })} /> {l}
              </label>
            ))}
            <Field label="Maximum total discount (%)" className="max-w-xs">
              <input type="number" min="0" max="100" className={inputCls} value={settings.maxDiscount ?? 50} onChange={(e) => setSettings({ ...settings, maxDiscount: Number(e.target.value) })} />
            </Field>
            <p className="text-xs text-slate-400">Changes are saved immediately.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="flex items-start gap-2 text-sm text-blue-800 bg-blue-50 border border-blue-100 rounded p-3">
              <Info className="w-4 h-4 mt-0.5 shrink-0" /> {tabDef.help}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Discount on *">
                <div className="flex gap-4 py-2">
                  {TARGETS.map((t) => (
                    <label key={t} className="flex items-center gap-1.5 text-sm">
                      <input type="checkbox" checked={!!form.targets[t]} onChange={(e) => setForm({ ...form, targets: { ...form.targets, [t]: e.target.checked } })} /> {t}
                    </label>
                  ))}
                </div>
              </Field>
              <Field label="Title *" className="md:col-span-2">
                <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Monsoon Saver" />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Field label="Stay from *"><input type="date" className={inputCls} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Field>
              <Field label="Stay to *"><input type="date" className={inputCls} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></Field>
              <Field label="Discount type">
                <select className={inputCls} value={form.valueType} onChange={(e) => setForm({ ...form, valueType: e.target.value })}>
                  <option value="%">Percentage (%)</option>
                  <option value="Flat">Flat (₹)</option>
                </select>
              </Field>
              <Field label="Value *"><input type="number" min="0" className={inputCls} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {extra && (
                <Field label={extra.label}>
                  {extra.type === 'select' ? (
                    <select className={inputCls} value={form[extra.key]} onChange={(e) => setForm({ ...form, [extra.key]: e.target.value })}>
                      {extra.options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type={extra.type} min="0" className={inputCls} value={form[extra.key]} onChange={(e) => setForm({ ...form, [extra.key]: e.target.value })} />
                  )}
                </Field>
              )}
              <Field label="Rooms" hint="None selected = all rooms" className="md:col-span-2">
                <div className="flex flex-wrap gap-3 py-2">
                  {types.map((t) => (
                    <label key={t.id} className="flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        checked={form.roomTypeIds.includes(t.id)}
                        onChange={(e) => setForm({ ...form, roomTypeIds: e.target.checked ? [...form.roomTypeIds, t.id] : form.roomTypeIds.filter((x) => x !== t.id) })}
                      /> {t.categoryName}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
            <Field label="Valid on"><WeekdayPicker value={form.days} onChange={(days) => setForm({ ...form, days })} /></Field>
            <button type="submit" className="px-5 py-2 bg-[#000082] text-white rounded-md text-sm font-bold hover:bg-blue-900">Save {activeTab.toLowerCase()}</button>
          </form>
        )}
      </div>

      {activeTab !== 'SETTINGS' && (
        <Panel title={`Added ${activeTab.toLowerCase()} discounts`}>
          <DataTable
            rows={rows}
            empty="No discounts of this type yet."
            columns={[
              { key: 'title', label: 'Title', render: (d) => <span className="font-bold">{d.title}{d.couponCode ? ` · ${d.couponCode}` : ''}</span> },
              { key: 'targets', label: 'On', render: (d) => d.targets.join(', ') },
              { key: 'dates', label: 'Stay dates', render: (d) => `${d.startDate} → ${d.endDate}` },
              { key: 'value', label: 'Discount', render: (d) => (d.valueType === '%' ? `${d.value}%` : `₹${d.value}`) },
              { key: 'rooms', label: 'Rooms', render: (d) => typeNames(d.roomTypeIds) },
              { key: 'days', label: 'Days', render: (d) => weekdaysText(d.days) },
              { key: 'status', label: 'Status', render: (d) => <button onClick={() => toggle(d)} className={`px-2 py-0.5 rounded text-xs font-bold border ${d.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{d.status}</button> },
              { key: 'act', label: '', render: (d) => <button onClick={() => remove(d)} className="text-rose-500 hover:text-rose-700" title="Delete"><Trash2 className="w-4 h-4" /></button> },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
