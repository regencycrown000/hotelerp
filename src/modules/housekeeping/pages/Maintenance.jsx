import { useState, useEffect } from 'react';
import { Loader2, Wrench, Plus, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { housekeepingService } from '../../../services/housekeepingService';

export default function Maintenance() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Active'); // Active will show Reported + In Progress

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setIsLoading(true);
        const data = await housekeepingService.getMaintenanceTasks();
        setTickets(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    // Optimistic UI update
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    try {
      await housekeepingService.updateMaintenanceTask(id, newStatus);
    } catch (err) {
      alert("Failed to update ticket.");
    }
  };

  // Filter Logic
  const filteredTickets = tickets.filter(t => {
    if (filter === 'Active') return t.status !== 'Resolved';
    return t.status === filter;
  });

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'High': return <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">High</span>;
      case 'Medium': return <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Medium</span>;
      default: return <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Low</span>;
    }
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'Resolved': return <span className="flex items-center text-xs font-bold text-green-700"><CheckCircle2 className="w-4 h-4 mr-1" /> Resolved</span>;
      case 'In Progress': return <span className="flex items-center text-xs font-bold text-blue-700"><Clock className="w-4 h-4 mr-1" /> In Progress</span>;
      default: return <span className="flex items-center text-xs font-bold text-red-700"><AlertTriangle className="w-4 h-4 mr-1" /> Reported</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Maintenance</h1>
          <p className="text-sm text-slate-500 mt-1">Track physical repairs, out-of-order rooms, and engineering tasks.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-bold text-white hover:bg-brand-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> Report Issue
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        {/* FILTERS */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex gap-2">
          {['Active', 'Reported', 'In Progress', 'Resolved'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${
                filter === f ? 'bg-slate-800 text-white' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* TASKS TABLE */}
        {isLoading ? (
          <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-brand-600 animate-spin" /></div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-16 text-center">
            <Wrench className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-medium text-slate-900">No Issues Found</h3>
            <p className="text-slate-500 text-sm mt-1">There are no maintenance tickets matching this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Ticket / Room</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Issue Description</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Reported By</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-base">Room {ticket.roomNo}</div>
                      <div className="text-xs text-slate-400">{ticket.id} • {ticket.dateReported}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800 max-w-xs truncate">{ticket.issue}</td>
                    <td className="px-6 py-4 text-slate-600">{ticket.reportedBy}</td>
                    <td className="px-6 py-4">{getPriorityBadge(ticket.priority)}</td>
                    <td className="px-6 py-4">{getStatusDisplay(ticket.status)}</td>
                    
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        {ticket.status === 'Reported' && (
                          <button 
                            onClick={() => handleUpdateStatus(ticket.id, 'In Progress')}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded font-bold text-xs hover:bg-blue-100 transition-colors"
                          >
                            Start Work
                          </button>
                        )}
                        {ticket.status !== 'Resolved' && (
                          <button 
                            onClick={() => handleUpdateStatus(ticket.id, 'Resolved')}
                            className="px-3 py-1.5 bg-green-500 text-white rounded font-bold text-xs hover:bg-green-600 shadow-sm transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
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
