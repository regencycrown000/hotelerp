import { useState } from 'react';
import { RefreshCw, Globe, Activity, CheckCircle2, AlertTriangle, DownloadCloud, MessageSquare, Code } from 'lucide-react';
import { useActiveProperty, usePms } from '../../../store/pmsStore';

export default function ChannelManager() {
  // --- STATE ---
  const { property } = useActiveProperty();
  const [roomTypes] = usePms('roomTypes');
  const [airbnb, setAirbnb] = usePms('airbnbConfig');
  const [airbnbMsg, setAirbnbMsg] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingBkg, setIsFetchingBkg] = useState(false);
  
  // Sync Logs State (Matching your screenshot)
  const [logs, setLogs] = useState([
    { id: 1, ota: 'Booking.com', time: '2026-08-22 20:45', message: 'Inventory pushed successfully (12 rooms)', type: 'success' },
    { id: 2, ota: 'MakeMyTrip', time: '2026-08-22 20:30', message: 'Error 401: Authentication token expired. Sync failed.', type: 'error' },
    { id: 3, ota: 'Expedia', time: '2026-08-22 20:15', message: "Rate plan 'Summer Splash' mapped successfully", type: 'success' }
  ]);

  // --- BOOKING.COM API SIMULATOR ---
  const handleSimulateBookingComFetch = () => {
    setIsFetchingBkg(true);
    
    // Simulating the network delay of hitting the Booking.com Sandbox API
    setTimeout(() => {
      // 2. The "Mock Payload" we pretend we just received from Booking.com
      // No OTA connection exists yet, so this only writes a log line. It used to add a fake
      // "Alex Johnson" booking to the real (synced) bookings.
      const newLog = {
        id: Date.now(),
        ota: 'Booking.com',
        time: new Date().toLocaleString('sv-SE').slice(0, 16), // YYYY-MM-DD HH:mm format
        message: 'Test only: no Booking.com connection is set up, so no bookings were fetched.',
        type: 'warning'
      };

      setLogs([newLog, ...logs]);
      setIsFetchingBkg(false);
    }, 1500);
  };

  const handleRefreshStatus = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Channel Manager Sync</h1>
          <p className="text-sm text-slate-500 mt-1">Monitor live connectivity and inventory distribution across OTAs.</p>
        </div>
        <button 
          onClick={handleRefreshStatus}
          disabled={isRefreshing}
          className="flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} /> 
          {isRefreshing ? 'Refreshing...' : 'Refresh Status'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: OTA Cards */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Active OTA Connections</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* BOOKING.COM CARD (With Developer Fetch) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-48">
              <div>
                <div className="flex items-center mb-1">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mr-3">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Booking.com</h4>
                    <p className="flex items-center text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Connected
                    </p>
                  </div>
                </div>
                <div className="mt-4 text-sm flex justify-between">
                  <span className="text-slate-500">Last Sync:</span>
                  <span className="font-medium text-slate-900">2 mins ago</span>
                </div>
                <div className="mt-1 text-sm flex justify-between">
                  <span className="text-slate-500">Pending Updates:</span>
                  <span className="font-medium text-slate-900">0</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 flex justify-center items-center py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded text-xs font-bold hover:bg-slate-100 transition-colors">
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Force Push
                </button>
                {/* THE DEV API SIMULATOR BUTTON */}
                <button 
                  onClick={handleSimulateBookingComFetch}
                  disabled={isFetchingBkg}
                  className="flex-1 flex justify-center items-center py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-70"
                >
                  <DownloadCloud className={`w-3.5 h-3.5 mr-1.5 ${isFetchingBkg ? 'animate-bounce' : ''}`} /> 
                  {isFetchingBkg ? 'Fetching...' : 'Test API Fetch'}
                </button>
              </div>
            </div>

            {/* EXPEDIA CARD */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-48">
              <div>
                <div className="flex items-center mb-1">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mr-3">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Expedia</h4>
                    <p className="flex items-center text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Connected
                    </p>
                  </div>
                </div>
                <div className="mt-4 text-sm flex justify-between">
                  <span className="text-slate-500">Last Sync:</span>
                  <span className="font-medium text-slate-900">5 mins ago</span>
                </div>
                <div className="mt-1 text-sm flex justify-between">
                  <span className="text-slate-500">Pending Updates:</span>
                  <span className="font-medium text-orange-500">2</span>
                </div>
              </div>
              <button className="w-full flex justify-center items-center py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded text-xs font-bold hover:bg-slate-100 transition-colors">
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Force Push
              </button>
            </div>

            {/* MAKEMYTRIP CARD (Error State) */}
            <div className="bg-rose-50/30 p-5 rounded-xl border border-rose-200 shadow-sm flex flex-col justify-between h-48">
              <div>
                <div className="flex items-center mb-1">
                  <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mr-3">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">MakeMyTrip</h4>
                    <p className="flex items-center text-xs font-bold text-rose-600">
                      <AlertTriangle className="w-3 h-3 mr-1" /> Sync Error
                    </p>
                  </div>
                </div>
                <div className="mt-4 text-sm flex justify-between">
                  <span className="text-slate-500">Last Sync:</span>
                  <span className="font-medium text-slate-900">45 mins ago</span>
                </div>
                <div className="mt-1 text-sm flex justify-between">
                  <span className="text-slate-500">Pending Updates:</span>
                  <span className="font-medium text-rose-600">14</span>
                </div>
              </div>
              <button className="w-full flex justify-center items-center py-2 bg-white border border-rose-200 text-slate-700 rounded text-xs font-bold hover:bg-rose-50 transition-colors">
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Retry Sync
              </button>
            </div>

            {/* AGODA CARD */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-48">
              <div>
                <div className="flex items-center mb-1">
                  <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mr-3">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Agoda</h4>
                    <p className="flex items-center text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Connected
                    </p>
                  </div>
                </div>
                <div className="mt-4 text-sm flex justify-between">
                  <span className="text-slate-500">Last Sync:</span>
                  <span className="font-medium text-slate-900">1 min ago</span>
                </div>
                <div className="mt-1 text-sm flex justify-between">
                  <span className="text-slate-500">Pending Updates:</span>
                  <span className="font-medium text-slate-900">0</span>
                </div>
              </div>
              <button className="w-full flex justify-center items-center py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded text-xs font-bold hover:bg-slate-100 transition-colors">
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Force Push
              </button>
            </div>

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
              {logs.map(log => (
                <div key={log.id} className="border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-[#000082]">{log.ota}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{log.time}</span>
                  </div>
                  <p className={`text-xs ${log.type === 'error' ? 'text-rose-600 font-medium' : 'text-slate-600'}`}>
                    {log.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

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
