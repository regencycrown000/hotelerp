import { useState, useEffect } from 'react';
import { MessageCircle, Send, CheckCircle2, LayoutTemplate, Clock, User } from 'lucide-react';

export default function WhatsAppAutomations() {
  const [activeTab, setActiveTab] = useState('logs');
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = () => {
      const savedLogs = JSON.parse(localStorage.getItem('global_whatsapp_logs')) || [];
      // Sort by newest first
      savedLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setLogs(savedLogs);
    };
    
    fetchLogs();
    
    // Listen for cross-tab or same-window storage updates
    window.addEventListener('whatsapp_log_updated', fetchLogs);
    return () => window.removeEventListener('whatsapp_log_updated', fetchLogs);
  }, []);

  const templates = [
    {
      id: 'tpl_welcome',
      name: 'Check-In Welcome',
      trigger: 'On Check-In',
      content: 'Welcome to LUXPMS, [Guest Name]! Tap here to view your digital room key and order in-room dining: luxpms.com/guest/[Room]',
      status: 'Active'
    },
    {
      id: 'tpl_checkout',
      name: 'Check-Out Billing',
      trigger: 'On Check-Out',
      content: 'Thank you for staying at LUXPMS, [Guest Name]. Attached is your final folio PDF for Room [Room]. Safe travels!',
      status: 'Active'
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#000082] to-[#0a0a1a] p-8 rounded-3xl shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <MessageCircle className="w-32 h-32 text-emerald-400" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-emerald-500/20 p-2 rounded-xl backdrop-blur-sm border border-emerald-500/30">
              <MessageCircle className="w-6 h-6 text-emerald-400 fill-emerald-400/20" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">WhatsApp Automations</h1>
          </div>
          <p className="text-indigo-100 font-medium max-w-xl">
            Proactively engage guests with automated, personalized WhatsApp messages seamlessly triggered by front desk actions.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 px-2">
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex items-center gap-2 px-6 py-3 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'logs' ? 'border-emerald-500 text-[#000082]' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <Send className="w-4 h-4" /> Message Logs
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`flex items-center gap-2 px-6 py-3 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'templates' ? 'border-emerald-500 text-[#000082]' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <LayoutTemplate className="w-4 h-4" /> Templates
        </button>
      </div>

      {/* Content */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
          {logs.length === 0 ? (
            <div className="p-20 flex flex-col items-center justify-center text-center">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                <MessageCircle className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No Messages Sent Yet</h3>
              <p className="text-slate-500 max-w-sm">When guests check in or out, their automated WhatsApp messages will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {logs.map((log) => (
                <div key={log.id} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-slate-50/50 transition-colors group">
                  <div className="shrink-0 flex flex-col items-center sm:items-start gap-2">
                    <div className="bg-emerald-50 text-emerald-600 rounded-full w-12 h-12 flex items-center justify-center border border-emerald-100 shadow-sm">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center sm:text-left whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-[#000082] flex items-center gap-1.5">
                          <User className="w-4 h-4 text-slate-400" /> {log.guestName}
                        </h4>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span className="text-sm font-bold text-slate-500">Room {log.roomNumber}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100 shadow-sm">
                        {log.type === 'check_in' ? 'Welcome Trigger' : 'Check-Out Trigger'}
                      </span>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative shadow-sm">
                      <div className="absolute -left-2 top-4 w-4 h-4 bg-slate-50 border-l border-t border-slate-100 rotate-[-45deg]"></div>
                      <p className="text-sm text-slate-700 leading-relaxed font-medium relative z-10">
                        {log.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="grid md:grid-cols-2 gap-6">
          {templates.map((tpl) => (
            <div key={tpl.id} className="bg-white rounded-2xl shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-8 flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900">{tpl.name}</h3>
                  <p className="text-sm font-bold text-slate-400 flex items-center gap-1.5 mt-1">
                    <Clock className="w-4 h-4" /> {tpl.trigger}
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-xs font-black uppercase tracking-wider shadow-sm">
                  {tpl.status}
                </span>
              </div>
              
              <div className="bg-gradient-to-br from-[#e0f2fe] to-[#dcfce7] p-6 rounded-2xl flex-1 flex flex-col justify-end">
                <div className="bg-white p-5 rounded-2xl rounded-tl-none shadow-sm relative w-[90%] border border-slate-50">
                  <p className="text-slate-800 text-sm font-medium leading-relaxed">{tpl.content}</p>
                  <span className="text-[10px] text-slate-400 absolute bottom-2 right-3 font-bold">12:00 PM</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
