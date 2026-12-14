import { useState, useEffect } from 'react';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle2, Globe, Activity } from 'lucide-react';
import { integrationService } from '../../../services/integrationService';

export default function ChannelManagerSync() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingChannel, setSyncingChannel] = useState(null);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      const result = await integrationService.getChannelStatus();
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForceSync = async (channelId, channelName) => {
    setSyncingChannel(channelId);
    try {
      await integrationService.forceSync(channelId);
      alert(`Sync triggered for ${channelName}. Inventory is updating.`);
      fetchStatus(); // Refresh data
    } catch (err) {
      alert(err.message);
    } finally {
      setSyncingChannel(null);
    }
  };

  if (isLoading && !data) {
    return <div className="flex justify-center p-24 text-[#000082]"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Channel Manager Sync</h1>
          <p className="text-sm text-slate-500 mt-1">Monitor live connectivity and inventory distribution across OTAs.</p>
        </div>
        <button 
          onClick={fetchStatus}
          className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh Status
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CHANNELS GRID */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Active OTA Connections</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.channels.map(channel => (
              <div key={channel.id} className={`p-5 rounded-xl shadow-sm border ${channel.status === 'Connected' ? 'bg-white border-slate-200' : 'bg-rose-50 border-rose-200'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${channel.status === 'Connected' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-100 text-rose-600'}`}>
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{channel.name}</h3>
                      <div className="flex items-center mt-0.5">
                        {channel.status === 'Connected' ? (
                          <span className="flex items-center text-xs font-bold text-emerald-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Connected</span>
                        ) : (
                          <span className="flex items-center text-xs font-bold text-rose-600"><AlertTriangle className="w-3 h-3 mr-1" /> Sync Error</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Last Sync:</span>
                    <span className="font-medium text-slate-700">{channel.lastSync}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Pending Updates:</span>
                    <span className={`font-medium ${channel.pendingUpdates > 0 ? 'text-amber-600' : 'text-slate-700'}`}>{channel.pendingUpdates}</span>
                  </div>
                </div>

                <button 
                  onClick={() => handleForceSync(channel.id, channel.name)}
                  disabled={syncingChannel === channel.id}
                  className="w-full flex items-center justify-center px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                >
                  {syncingChannel === channel.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />} Force Push
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* SYNC LOGS */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Recent Sync Logs</h2>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {data.logs.map((log, idx) => (
                <div key={idx} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-[#000082]">{log.channel}</span>
                    <span className="text-[10px] font-bold text-slate-400">{log.time}</span>
                  </div>
                  <p className={`text-sm ${log.event.includes('Error') || log.event.includes('failed') ? 'text-rose-600 font-medium' : 'text-slate-600'}`}>
                    {log.event}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
