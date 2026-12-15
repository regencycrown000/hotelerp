import { useState } from 'react';
import { RefreshCw, Globe, Activity, CheckCircle2, DownloadCloud, MessageSquare, Code, PlugZap } from 'lucide-react';

import { useActiveProperty, usePms } from '../../../store/pmsStore';
import AgodaSetup, { useAgodaStatus } from '../components/AgodaSetup';

const OTAS = ['Booking.com', 'Expedia', 'MakeMyTrip / Goibibo', 'Agoda'];

export default function ChannelManager() {
  // --- STATE ---
  const { property } = useActiveProperty();
  const [roomTypes] = usePms('roomTypes');
  const [airbnb, setAirbnb] = usePms('airbnbConfig');
  const [airbnbMsg, setAirbnbMsg] = useState('');

  // Only Agoda has an integration (booking import). The others stay "Not connected".
  const [agoda, reloadAgoda] = useAgodaStatus();
  const agodaLinked = /^\d+$/.test(String(property?.agoda?.hotelId || ''));
  const agodaOn = !!(agoda?.configured && agoda?.ok && agodaLinked);
  const connections = OTAS.map((name) => (name === 'Agoda'
    ? { name, connected: agodaOn, lastSync: agodaLinked && agoda?.lastOkAt ? new Date(agoda.lastOkAt).toLocaleString() : null, pending: null, note: agodaOn ? 'Bookings only' : null }
    : { name, connected: false, lastSync: null, pending: null }));
  const logs = agoda?.lastRun ? [{
    id: 'agoda', ota: 'Agoda', time: new Date(agoda.lastRun).toLocaleString(), type: agoda.ok ? 'success' : 'error',
    message: agoda.ok
      ? `Booking fetch worked: ${agoda.lastCounts?.received || 0} new, ${agoda.lastCounts?.updated || 0} updated, ${agoda.lastCounts?.cancelled || 0} cancelled`
      : agoda.error || 'Booking fetch failed',
  }] : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Channel Manager Sync</h1>
        <p className="text-sm text-slate-500 mt-1">
          OTA connections for {property?.name}. Agoda bookings can be imported (set up below). Rates and availability are not sent to any OTA yet.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: OTA Cards */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">OTA Connections</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connections.map((c) => (
              <div key={c.name} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-48">
                <div>
                  <div className="flex items-center mb-1">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mr-3">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{c.name}</h4>
                      {c.connected ? (
                        <p className="flex items-center text-xs font-bold text-emerald-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Connected{c.note ? ` · ${c.note}` : ''}</p>
                      ) : (
                        <p className="flex items-center text-xs font-bold text-slate-500"><PlugZap className="w-3 h-3 mr-1" /> Not connected</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 text-sm flex justify-between">
                    <span className="text-slate-500">Last Sync:</span>
                    <span className="font-medium text-slate-400">{c.lastSync || '—'}</span>
                  </div>
                  <div className="mt-1 text-sm flex justify-between">
                    <span className="text-slate-500">Pending Updates:</span>
                    <span className="font-medium text-slate-400">{c.pending ?? '—'}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled
                    title={c.connected ? `Sending rates to ${c.name} is not built yet` : `${c.name} is not connected`}
                    className="flex-1 flex justify-center items-center py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded text-xs font-bold hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Force Push
                  </button>
                  <button
                    type="button"
                    disabled={!c.connected}
                    onClick={c.name === 'Agoda' ? () => document.getElementById('agoda-setup')?.scrollIntoView({ behavior: 'smooth' }) : undefined}
                    title={c.connected ? undefined : `${c.name} is not connected`}
                    className="flex-1 flex justify-center items-center py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                  >
                    <DownloadCloud className="w-3.5 h-3.5 mr-1.5" /> {c.name === 'Agoda' ? 'Fetch Bookings' : 'Test API Fetch'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Sync Logs */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full max-h-[500px] flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Recent Sync Logs</h3>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              {logs.length === 0 && <p className="text-xs text-slate-400">No sync activity yet.</p>}
              {logs.map((log) => (
                <div key={log.id} className="border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-[#000082]">{log.ota}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{log.time}</span>
                  </div>
                  <p className={`text-xs ${log.type === 'error' ? 'text-rose-600 font-medium' : 'text-slate-600'}`}>{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div id="agoda-setup"><AgodaSetup status={agoda} reload={reloadAgoda} /></div>

      {/* AIRBNB CONNECT & MESSAGING + WEBSITE WIDGETS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Airbnb Listings & Guest Notes</h3>
              <p className="text-xs text-slate-500">Mark which {property?.name} room categories are listed on Airbnb, and keep notes on Airbnb guest chats. LuxePMS is not connected to Airbnb: nothing here is sent to or received from Airbnb.</p>
            </div>
            <MessageSquare className="w-5 h-5 text-rose-500" />
          </div>

          <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
            {roomTypes.map((rt) => {
              const connected = !!airbnb?.connected?.[rt.id];
              return (
                <div key={rt.id} className="p-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{rt.categoryName}</span>
                  <button
                    type="button"
                    onClick={() => setAirbnb({ ...airbnb, connected: { ...(airbnb?.connected || {}), [rt.id]: !connected } })}
                    className={`px-3 py-1 rounded text-xs font-bold ${connected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-900 text-white'}`}
                  >
                    {connected ? 'Listed on Airbnb' : 'Mark as listed'}
                  </button>
                </div>
              );
            })}
            {roomTypes.length === 0 && <div className="p-4 text-xs text-slate-400">No room categories yet.</div>}
          </div>

          <div className="pt-2 space-y-2">
            <div className="text-xs font-bold text-slate-600 uppercase">Airbnb Guest Notes</div>
            <div className="max-h-32 overflow-y-auto space-y-1.5">
              {(airbnb?.messages || []).map((m, i) => (
                <div key={i} className="text-xs bg-slate-50 p-2 rounded border border-slate-100 flex justify-between">
                  <span>{m.text}</span>
                  <span className="text-slate-400">{m.at?.slice(0, 10)}</span>
                </div>
              ))}
              {!(airbnb?.messages || []).length && <p className="text-xs text-slate-400">No notes yet.</p>}
            </div>
            <div className="flex gap-2">
              <input value={airbnbMsg} onChange={(e) => setAirbnbMsg(e.target.value)} placeholder="Add a note about an Airbnb guest..." className="flex-1 border border-slate-300 rounded px-3 py-1.5 text-xs" />
              <button
                type="button"
                onClick={() => {
                  if (!airbnbMsg.trim()) return;
                  setAirbnb({ ...airbnb, messages: [{ text: airbnbMsg.trim(), at: new Date().toISOString() }, ...(airbnb?.messages || [])] });
                  setAirbnbMsg('');
                }}
                className="px-3 py-1.5 bg-rose-500 text-white rounded text-xs font-bold"
              >
                Save note
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Widgets for {property?.name}'s Website</h3>
              <p className="text-xs text-slate-500">Paste these into the hotel website. They show live rates, free rooms and MLOS/stop-sell from LuxePMS for this hotel only.</p>
            </div>
            <Code className="w-5 h-5 text-[#000082]" />
          </div>
          {[
            { label: 'Search widget (dates, prices, free rooms)', path: `widget/search?hotel=${encodeURIComponent(property?.code || '')}`, height: 520 },
            { label: "Rate widget (tonight's rates)", path: `widget/rates?hotel=${encodeURIComponent(property?.code || '')}`, height: 320 },
            { label: 'Web check-in (guests enter booking ID and mobile)', path: 'web-checkin', height: 560 },
          ].map((w) => {
            const code = `<iframe src="${window.location.origin}${window.location.pathname}#/${w.path}" title="${property?.name} ${w.label.split(' (')[0]}" width="100%" height="${w.height}" style="border:0"></iframe>`;
            return (
              <div key={w.path} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">{w.label}</span>
                  <div className="flex gap-2">
                    <a href={`#/${w.path}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-500 hover:underline">Preview</a>
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(code); alert('Embed code copied.'); }} className="text-xs font-bold text-[#000082] hover:underline">Copy</button>
                  </div>
                </div>
                <pre className="bg-slate-900 text-emerald-300 p-3 rounded-lg text-[11px] overflow-x-auto whitespace-pre-wrap break-all">{code}</pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
