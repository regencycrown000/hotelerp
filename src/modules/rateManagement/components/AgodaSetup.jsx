import { useEffect, useState } from 'react';
import { DownloadCloud, Save, AlertTriangle, CheckCircle2 } from 'lucide-react';
import apiClient from '../../../services/apiClient';
import { useAuthStore } from '../../../store/authStore';
import { useActiveProperty, usePms } from '../../../store/pmsStore';

const when = (iso) => (iso ? new Date(iso).toLocaleString() : '—');

// Agoda booking import for the selected hotel: its Agoda hotel ID, which Agoda room ID
// is which room category, and the server's import status. The Agoda login itself is a
// server secret the owner sets; it never passes through the app.
export function useAgodaStatus() {
  const [status, setStatus] = useState(null);
  const load = async () => {
    try { setStatus((await apiClient.get('/agoda/status')).data); } catch { setStatus({ unreachable: true }); }
  };
  useEffect(() => { load(); }, []);
  return [status, load];
}

export default function AgodaSetup({ status, reload }) {
  const { property, propertyId } = useActiveProperty();
  const [, setProperties] = usePms('properties');
  const [roomTypes] = usePms('roomTypes');
  const isAdmin = /admin/i.test(useAuthStore((s) => s.user?.role) || '');
  const [hotelId, setHotelId] = useState('');
  const [roomIds, setRoomIds] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const saved = property?.agoda || {};
  useEffect(() => {
    setHotelId(saved.hotelId || '');
    setRoomIds(saved.roomIds || {});
    setMsg('');
  }, [propertyId, JSON.stringify(saved)]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    const id = hotelId.trim();
    if (id && !/^\d{1,15}$/.test(id)) return setMsg('The Agoda hotel ID is a number, as shown in Agoda YCS.');
    const clean = Object.fromEntries(Object.entries(roomIds).map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
    if (Object.values(clean).some((v) => !/^\d{1,15}$/.test(v))) return setMsg('Agoda room IDs are numbers, as shown in Agoda YCS.');
    setProperties((prev) => prev.map((p) => (p.id === propertyId ? { ...p, agoda: { ...(p.agoda || {}), hotelId: id, roomIds: clean } } : p)));
    setMsg(`Agoda settings saved for ${property.name}.`);
  };

  const fetchNow = async () => {
    setBusy(true); setMsg('');
    try {
      const r = (await apiClient.post('/agoda/sync')).data;
      if (r.ok) {
        const c = r.counts || {};
        setMsg(`Done: ${c.received || 0} new, ${c.updated || 0} updated, ${c.cancelled || 0} cancelled. New bookings appear in the Booking Report within a few seconds.`);
      } else setMsg(r.error || 'Agoda fetch failed.');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not reach the LuxePMS server.');
    } finally {
      setBusy(false); reload();
    }
  };

  const savedId = (saved.hotelId || '').trim();
  const canFetch = isAdmin && status?.configured && savedId && savedId === hotelId.trim();

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">Agoda Bookings for {property?.name}</h3>
        <p className="text-xs text-slate-500">
          LuxePMS fetches new, changed and cancelled Agoda bookings every 15 minutes and adds them to the Booking Report as "Agoda".
          Prices and availability are not sent to Agoda yet.
        </p>
      </div>

      {/* Server status */}
      {!status ? (
        <p className="text-xs text-slate-400">Checking Agoda status…</p>
      ) : status.unreachable ? (
        <p className="text-xs text-rose-600">Could not reach the LuxePMS server for the Agoda status.</p>
      ) : !status.configured ? (
        <div className="text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-3 flex">
          <AlertTriangle className="w-4 h-4 mr-2 shrink-0" />
          <span>The Agoda login (Client ID and Client Secret, or API key) is not set on the server yet. The owner adds it once on the server; it is not typed into this page.</span>
        </div>
      ) : (
        <div className={`text-xs rounded-lg p-3 border flex ${status.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
          {status.ok ? <CheckCircle2 className="w-4 h-4 mr-2 shrink-0" /> : <AlertTriangle className="w-4 h-4 mr-2 shrink-0" />}
          <span>
            Agoda login is set ({status.method === 'oauth' ? 'Client ID' : 'API key — Agoda ends API keys after 2026, switch to a Client ID'}).
            {' '}Last fetch: {when(status.lastRun)}{status.ok ? ' (worked)' : status.error ? ` — ${status.error.replace(/\.$/, '')}` : ''}.
            {status.lastOkAt && !status.ok && <> Last successful fetch: {when(status.lastOkAt)}.</>}
          </span>
        </div>
      )}

      {/* Per-hotel mapping */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Agoda hotel ID</label>
          <input value={hotelId} onChange={(e) => setHotelId(e.target.value)} disabled={!isAdmin} placeholder="e.g. 1234567" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-50" />
          <p className="text-[10px] text-slate-400 mt-1">Shown in Agoda YCS next to the property name.</p>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Agoda room ID for each room category</label>
          <div className="border border-slate-100 rounded-lg divide-y divide-slate-100">
            {roomTypes.length === 0 && <p className="p-3 text-xs text-slate-400">No room categories for this hotel.</p>}
            {roomTypes.map((rt) => (
              <div key={rt.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-sm text-slate-800">{rt.categoryName || rt.name}</span>
                <input value={roomIds[rt.id] || ''} onChange={(e) => setRoomIds({ ...roomIds, [rt.id]: e.target.value })} disabled={!isAdmin} placeholder="Agoda room ID" className="w-40 border border-slate-300 rounded px-2 py-1 text-xs disabled:bg-slate-50" />
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Bookings for an Agoda room not listed here still come in, marked with Agoda's room name.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {isAdmin && (
          <button type="button" onClick={save} className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-xs font-bold hover:bg-blue-900">
            <Save className="w-3.5 h-3.5 mr-1.5" /> Save Agoda settings
          </button>
        )}
        <button
          type="button"
          onClick={fetchNow}
          disabled={!canFetch || busy}
          title={!isAdmin ? 'Only an admin can fetch' : !status?.configured ? 'Agoda login is not set on the server' : !savedId || savedId !== hotelId.trim() ? 'Save the Agoda hotel ID first' : undefined}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <DownloadCloud className={`w-3.5 h-3.5 mr-1.5 ${busy ? 'animate-bounce' : ''}`} /> {busy ? 'Fetching…' : 'Fetch Agoda bookings now'}
        </button>
        {msg && <span className="text-xs font-medium text-slate-700">{msg}</span>}
      </div>
    </div>
  );
}
