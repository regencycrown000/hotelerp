import { useState, useEffect } from 'react';
import { Loader2, MonitorSmartphone, Wifi, Clock, LogOut, ShieldAlert } from 'lucide-react';
import { userService } from '../../../services/userService';

export default function InHouseUsers() {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTerminating, setIsTerminating] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        const data = await userService.getInHouseUsers();
        setSessions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSessions();
  }, []);

  const handleForceLogout = async (sessionId, userName) => {
    if (!window.confirm(`Are you sure you want to force logout ${userName}? Any unsaved work on their terminal will be lost.`)) {
      return;
    }
    
    setIsTerminating(sessionId);
    try {
      await userService.terminateSession(sessionId);
      alert(`${userName}'s session has been terminated.`);
      setSessions(prev => prev.filter(s => s.sessionId !== sessionId));
    } catch (err) {
      alert(err.message);
    } finally {
      setIsTerminating(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Sessions</h1>
          <p className="text-sm text-slate-500 mt-1">Monitor currently logged-in staff and manage terminal security.</p>
        </div>
        <div className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-bold flex items-center shadow-sm">
          <Wifi className="w-4 h-4 mr-2" /> {sessions.length} Users Online
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : sessions.length === 0 ? (
          <div className="p-24 text-center">
            <MonitorSmartphone className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm mt-1">No active sessions found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Device & IP</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Login Time</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sessions.map(session => (
                  <tr key={session.sessionId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{session.user}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{session.role}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700 flex items-center">
                        <MonitorSmartphone className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> {session.device}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-1">{session.ip}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {session.loginTime}
                    </td>
                    <td className="px-6 py-4">
                      {session.status === 'Active' ? (
                        <span className="flex items-center w-fit px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span> Active
                        </span>
                      ) : (
                        <span className="flex items-center w-fit px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-bold">
                          <Clock className="w-3 h-3 mr-1" /> Idle
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleForceLogout(session.sessionId, session.user)}
                        disabled={isTerminating === session.sessionId || session.user.includes('You')}
                        className="inline-flex items-center px-3 py-1.5 bg-white border border-rose-200 text-rose-600 rounded text-xs font-bold hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:hover:bg-white"
                        title={session.user.includes('You') ? "Cannot terminate your own session here." : "Force Logout"}
                      >
                        {isTerminating === session.sessionId ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <><LogOut className="w-3.5 h-3.5 mr-1.5" /> Force Logout</>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex items-start text-sm text-blue-800">
        <ShieldAlert className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-blue-600" />
        <p><strong>Security Notice:</strong> Sessions marked as "Idle" have had no keyboard or mouse activity for over 15 minutes. It is recommended to terminate idle sessions on shared Front Desk terminals.</p>
      </div>
    </div>
  );
}
