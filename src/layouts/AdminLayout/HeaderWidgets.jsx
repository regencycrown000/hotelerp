import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Check, ChevronDown, IndianRupee, MessageCircle, Package } from 'lucide-react';
import { getRate, isoDate, isAdminUser, useActiveProperty, usePms } from '../../store/pmsStore';
import { getSyncStatus, STATUS_EVENT } from '../../store/sync';

function Popover({ icon: Icon, label, badge, children, width = 'w-80' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="relative flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50"
      >
        <Icon className="w-4 h-4" /> <span className="hidden lg:inline">{label}</span>
        {badge > 0 && <span className="ml-0.5 px-1.5 rounded-full bg-emerald-500 text-white text-[10px]">{badge}</span>}
      </button>
      {open && (
        <div className={`absolute right-0 mt-2 ${width} bg-white rounded-lg shadow-lg border border-slate-200 z-50`} onClick={(e) => e.target.closest('[data-close]') && setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

// Today's Booking Engine rate for each active room type and plan.
export function RateWidget() {
  const navigate = useNavigate();
  const [types] = usePms('roomTypes');
  const [plans] = usePms('ratePlans');
  const [rates] = usePms('rates');
  const today = isoDate(new Date());
  const rows = plans
    .filter((p) => p.status === 'Active')
    .map((p) => ({ p, t: types.find((t) => t.id === p.roomTypeId) }))
    .filter((x) => x.t && x.t.status === 'Active')
    .sort((a, b) => a.t.priority - b.t.priority);

  return (
    <Popover icon={IndianRupee} label="Rate Widget">
      <div className="p-3 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">Today's rates · Booking Engine</div>
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
        {rows.length === 0 && <p className="p-4 text-sm text-slate-500">No active rate plans.</p>}
        {rows.map(({ p, t }) => {
          const r = getRate(rates, p.id, 'Booking Engine', today, t);
          return (
            <div key={p.id} className="px-3 py-2 flex justify-between text-sm">
              <span className="text-slate-700">{t.categoryName} <span className="text-slate-400">· {p.rateType}</span></span>
              <span className={`font-bold ${r.stopSell ? 'text-rose-500 line-through' : 'text-slate-900'}`}>₹{Number(r.person2).toLocaleString('en-IN')}</span>
            </div>
          );
        })}
      </div>
      <button data-close onClick={() => navigate('/rate-management/rates')} className="w-full p-2.5 text-sm font-bold text-[#000082] border-t border-slate-100 hover:bg-slate-50">Open Rates</button>
    </Popover>
  );
}

export function WhatsAppWidget() {
  const navigate = useNavigate();
  const [logs] = usePms('whatsappLogs');
  const today = isoDate(new Date());
  const list = Array.isArray(logs) ? logs : [];
  const todayCount = list.filter((l) => (l.timestamp || '').slice(0, 10) === today).length;
  return (
    <Popover icon={MessageCircle} label="WhatsApp" badge={todayCount}>
      <div className="p-3 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">WhatsApp transactions · {list.length} total, {todayCount} today</div>
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
        {list.length === 0 && <p className="p-4 text-sm text-slate-500">No WhatsApp messages sent yet.</p>}
        {[...list].sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || '')).slice(0, 6).map((l) => (
          <div key={l.id} className="px-3 py-2 text-sm">
            <div className="flex justify-between"><span className="font-bold text-slate-800">{l.guestName || 'Guest'}</span><span className="text-xs text-slate-400">{(l.type || '').replace('_', '-')}</span></div>
            <div className="text-xs text-slate-500 truncate">{l.message}</div>
          </div>
        ))}
      </div>
      <button data-close onClick={() => navigate('/communications/whatsapp')} className="w-full p-2.5 text-sm font-bold text-[#000082] border-t border-slate-100 hover:bg-slate-50">Open WhatsApp log</button>
    </Popover>
  );
}

const SERVICES = ['PMS', 'Booking Engine', 'Channel Manager', 'WhatsApp'];

// Subscribed services and their renewal dates, as entered by the hotel.
export function ServicesWidget() {
  const [services, setServices] = usePms('pms_services');
  const map = Array.isArray(services) ? {} : services;
  const today = isoDate(new Date());
  const soon = SERVICES.filter((s) => map[s] && map[s] <= isoDate(new Date(Date.now() + 15 * 86400000))).length;
  return (
    <Popover icon={Package} label="Services" badge={soon}>
      <div className="p-3 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">Services & renewal</div>
      <div className="p-3 space-y-2">
        {SERVICES.map((s) => {
          const due = map[s];
          const state = !due ? 'Not set' : due < today ? 'Expired' : due <= isoDate(new Date(Date.now() + 15 * 86400000)) ? 'Due soon' : 'Active';
          return (
            <div key={s} className="flex items-center justify-between gap-2 text-sm">
              <span className="text-slate-700 w-32">{s}</span>
              <input
                type="date"
                aria-label={`${s} renewal date`}
                value={due || ''}
                onChange={(e) => setServices({ ...map, [s]: e.target.value })}
                className="border border-slate-300 rounded px-2 py-1 text-xs"
              />
              <span className={`text-[10px] font-bold w-14 text-right ${state === 'Expired' ? 'text-rose-600' : state === 'Due soon' ? 'text-amber-600' : state === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`}>{state}</span>
            </div>
          );
        })}
        <p className="text-[11px] text-slate-400 pt-1">Enter each renewal date; services due within 15 days are flagged.</p>
      </div>
    </Popover>
  );
}

const SYNC_LABEL = {
  synced: { text: 'Saved', cls: 'bg-emerald-500', title: 'All changes are saved to the server.' },
  syncing: { text: 'Saving…', cls: 'bg-amber-400', title: 'Sending changes to the server.' },
  offline: { text: 'Offline', cls: 'bg-rose-500', title: 'Server unreachable. Changes are kept in this browser and sent when it reconnects.' },
  idle: { text: 'Not synced', cls: 'bg-slate-300', title: 'Sign in to sync with the server.' },
};

// Shows whether room & rate data is in step with the server.
export function SyncStatus() {
  const [status, setStatus] = useState(getSyncStatus());
  useEffect(() => {
    const on = (e) => setStatus(e.detail);
    window.addEventListener(STATUS_EVENT, on);
    return () => window.removeEventListener(STATUS_EVENT, on);
  }, []);
  const s = SYNC_LABEL[status] || SYNC_LABEL.idle;
  return (
    <span role="status" title={s.title} className="flex items-center gap-1.5 text-xs font-bold text-slate-500 px-1">
      <span className={`w-2 h-2 rounded-full ${s.cls}`} aria-hidden="true" /> {s.text}
    </span>
  );
}

// Hotel switcher in the top bar (left of "Saved").
export function HotelSwitcher() {
  const navigate = useNavigate();
  const { property, properties, setActiveProperty } = useActiveProperty();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const admin = isAdminUser();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Switch active hotel"
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors max-w-[220px]"
      >
        <Building2 className="w-4 h-4 text-[#000082] shrink-0" />
        <span className="truncate">{property?.name || 'Select Hotel'}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 z-50 py-1">
          <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Active Property
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
            {properties.map((p) => {
              const active = p.id === property?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveProperty(p.id);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between text-sm hover:bg-slate-50 transition-colors ${active ? 'bg-indigo-50/60 text-[#000082] font-bold' : 'text-slate-700'}`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-400 font-normal truncate">{p.city || p.code}</div>
                  </div>
                  {active && <Check className="w-4 h-4 text-[#000082] shrink-0" />}
                </button>
              );
            })}
          </div>
          {admin && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/properties');
              }}
              className="w-full px-3 py-2 text-xs font-bold text-[#000082] border-t border-slate-100 hover:bg-slate-50 text-center"
            >
              Manage Properties
            </button>
          )}
        </div>
      )}
    </div>
  );
}
