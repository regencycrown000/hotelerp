import { useState, useEffect } from 'react';
import { Loader2, Moon, AlertTriangle, CheckCircle2, PlayCircle, CalendarClock, History } from 'lucide-react';
import { financialService } from '../../../services/financialService';

export default function NightAuditDashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setIsLoading(true);
        const result = await financialService.getNightAuditStatus();
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const handleExecute = async () => {
    if (!window.confirm(`Are you absolutely sure you want to run the Night Audit? This will permanently close the business date ${data.currentBusinessDate} and roll over to ${data.nextBusinessDate}.`)) {
      return;
    }
    
    setIsExecuting(true);
    try {
      await financialService.executeNightAudit();
      alert('Night Audit Successful! Business date has been advanced.');
      // In a real app, this would trigger a logout or full state refresh
      window.location.reload(); 
    } catch (err) {
      alert(err.message);
    } finally {
      setIsExecuting(false);
    }
  };

  if (isLoading || !data) {
    return <div className="flex justify-center p-24 text-[#000082]"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  const hasBlockingTasks = data.preAuditChecklist.some(task => task.isBlocking && task.status === 'Pending');

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-xl shadow-md">
        <div className="flex items-center">
          <Moon className="w-8 h-8 text-indigo-400 mr-4" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Night Audit Operations</h1>
            <p className="text-sm text-slate-400 mt-0.5">Finalize financials and roll over the business day.</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Current Business Date</p>
          <div className="text-2xl font-black text-indigo-300 flex items-center justify-end">
            <CalendarClock className="w-5 h-5 mr-2" /> {data.currentBusinessDate}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PRE-AUDIT CHECKLIST */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Pre-Audit Checklist</h2>
          </div>
          <div className="p-5 flex-1 space-y-4">
            {data.preAuditChecklist.map(task => (
              <div key={task.id} className="flex items-start justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                <div className="flex items-start">
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  ) : (
                    <AlertTriangle className={`w-5 h-5 mr-3 shrink-0 ${task.isBlocking ? 'text-rose-500' : 'text-amber-500'}`} />
                  )}
                  <div>
                    <p className={`text-sm font-bold ${task.status === 'Completed' ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
                      {task.task}
                    </p>
                    {task.status === 'Pending' && task.isBlocking && (
                      <p className="text-xs text-rose-600 font-medium mt-0.5">Must be resolved before audit.</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* EXECUTE CONTROL */}
          <div className="p-5 border-t border-slate-200 bg-slate-50">
            {hasBlockingTasks ? (
              <div className="p-4 bg-rose-50 text-rose-700 rounded-lg text-sm font-bold flex items-center border border-rose-200">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Resolve all blocking pending tasks to unlock the Night Audit.
              </div>
            ) : (
              <button 
                onClick={handleExecute}
                disabled={isExecuting}
                className="w-full flex items-center justify-center px-6 py-4 bg-[#000082] text-white rounded-lg text-lg font-black hover:bg-blue-900 transition-colors shadow-lg disabled:opacity-50"
              >
                {isExecuting ? <Loader2 className="w-6 h-6 animate-spin mr-3" /> : <PlayCircle className="w-6 h-6 mr-3" />} 
                {isExecuting ? 'Processing End of Day...' : `Execute Audit & Rollover to ${data.nextBusinessDate}`}
              </button>
            )}
          </div>
        </div>

        {/* AUDIT HISTORY LOG */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Recent Audit Logs</h2>
            <History className="w-4 h-4 text-slate-400" />
          </div>
          <div className="p-0">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3 font-bold text-slate-400 text-xs uppercase">Business Date</th>
                  <th className="px-5 py-3 font-bold text-slate-400 text-xs uppercase">Executed By</th>
                  <th className="px-5 py-3 font-bold text-slate-400 text-xs uppercase text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.recentAudits.map((audit, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900">{audit.date}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{audit.runAt}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-600 font-mono text-xs">{audit.user}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="font-bold text-slate-900">{formatINR(audit.revenue)}</div>
                      <div className="text-[11px] text-emerald-600 font-bold mt-0.5">Occ: {audit.occupancy}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
