import { useState, useEffect } from 'react';
import { Loader2, Search, Activity, Filter, Download } from 'lucide-react';
import { managementService } from '../../../services/managementService';

export default function ActivityLogsList() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');

  const defaultLogs = [
    { id: 'LOG-9942', timestamp: '2026-08-22 19:45:12', user: 'Admin', ip: '192.168.1.105', module: 'Financial', action: 'Night Audit Executed', details: 'Business date advanced to 2026-08-23' },
    { id: 'LOG-9941', timestamp: '2026-08-22 18:30:00', user: 'Ravi Kumar', ip: '192.168.1.112', module: 'Front Desk', action: 'Check-In', details: 'Guest checked into Room 205 (Res: RES-5001)' },
    { id: 'LOG-9940', timestamp: '2026-08-22 14:15:22', user: 'Sunita Sharma', ip: '192.168.1.118', module: 'Housekeeping', action: 'Status Update', details: 'Room 101 marked as Clean & Inspected' },
    { id: 'LOG-9939', timestamp: '2026-08-22 11:05:45', user: 'Admin', ip: '192.168.1.105', module: 'User Management', action: 'Permission Change', details: 'Updated permissions for role: Front Desk Agent' },
    { id: 'LOG-9938', timestamp: '2026-08-22 09:20:10', user: 'System', ip: 'localhost', module: 'Inventory', action: 'Low Stock Alert', details: 'SKU-301 (King Size Sheets) dropped below minimum level' }
  ];

  useEffect(() => {
    const fetchLogs = () => {
      setIsLoading(true);
      try {
        const savedLogs = JSON.parse(localStorage.getItem('global_activity_logs'));
        if (savedLogs && savedLogs.length > 0) {
          setLogs(savedLogs);
        } else {
          setLogs(defaultLogs);
          localStorage.setItem('global_activity_logs', JSON.stringify(defaultLogs));
        }
      } catch (err) {
        console.error(err);
        setLogs(defaultLogs);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getModuleBadge = (module) => {
    const styles = {
      'Front Desk': 'bg-blue-50 text-blue-700 border-blue-200',
      'Financial': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Housekeeping': 'bg-amber-50 text-amber-700 border-amber-200',
      'Inventory': 'bg-orange-50 text-orange-700 border-orange-200',
      'User Management': 'bg-purple-50 text-purple-700 border-purple-200',
      'System': 'bg-slate-100 text-slate-700 border-slate-300'
    };
    const appliedStyle = styles[module] || 'bg-slate-50 text-slate-600 border-slate-200';
    return <span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase tracking-wider ${appliedStyle}`}>{module}</span>;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.details.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModule = moduleFilter === 'All' || log.module === moduleFilter;
    return matchesSearch && matchesModule;
  });

  const uniqueModules = ['All', ...new Set(logs.map(log => log.module))];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Activity Logs</h1>
          <p className="text-sm text-slate-500 mt-1">Immutable audit trail of all user actions and system events.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm">
          <Download className="w-4 h-4 mr-2" /> Export Audit Trail
        </button>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Filters & Search */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
            <Filter className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            {uniqueModules.map(mod => (
              <button 
                key={mod}
                onClick={() => setModuleFilter(mod)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  moduleFilter === mod ? 'bg-[#000082] text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by user, action, or details..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-24 text-center">
            <Activity className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm mt-1">No activity logs found for your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Timestamp / ID</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">User & IP</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Module</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Action & Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{log.timestamp}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{log.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-[#000082]">{log.user}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{log.ip}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getModuleBadge(log.module)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{log.action}</div>
                      <div className="text-xs text-slate-500 mt-0.5 pr-8">{log.details}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
