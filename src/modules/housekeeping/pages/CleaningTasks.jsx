import { useState, useEffect } from 'react';
import { Loader2, ClipboardList, User, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { housekeepingService } from '../../../services/housekeepingService';

export default function CleaningTasks() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  // Mock list of housekeeping staff for assignment dropdowns
  const staffList = ["Unassigned", "Maria G.", "Sarah Connor", "John D.", "Elena R."];

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setIsLoading(true);
        const data = await housekeepingService.getCleaningTasks();
        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleUpdateTask = async (taskId, field, value) => {
    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, [field]: value } : t));
    try {
      await housekeepingService.updateTask(taskId, { [field]: value });
    } catch (err) {
      alert("Failed to update task.");
    }
  };

  const filteredTasks = filter === 'All' ? tasks : tasks.filter(t => t.status === filter);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Completed': return <span className="flex items-center text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Completed</span>;
      case 'In Progress': return <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full"><Clock className="w-3.5 h-3.5 mr-1" /> In Progress</span>;
      default: return <span className="flex items-center text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full"><AlertCircle className="w-3.5 h-3.5 mr-1" /> Pending</span>;
    }
  };

  const getPriorityColor = (priority) => {
    if (priority === 'High') return 'text-red-600 font-bold';
    if (priority === 'Medium') return 'text-amber-600 font-bold';
    return 'text-slate-600';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cleaning Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">Assign and track daily housekeeping workloads.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-bold text-white hover:bg-brand-700 transition-colors shadow-sm">
          <ClipboardList className="w-4 h-4 mr-2" /> Generate Daily Tasks
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        {/* FILTERS */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex gap-2">
          {['All', 'Pending', 'In Progress', 'Completed'].map(f => (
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
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Task ID / Room</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Task Type</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Assignee</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-base">Room {task.roomNo}</div>
                      <div className="text-xs text-slate-400">{task.id}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{task.taskType}</td>
                    <td className={`px-6 py-4 ${getPriorityColor(task.priority)}`}>{task.priority}</td>
                    
                    {/* Assignee Dropdown */}
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-slate-400 mr-2" />
                        <select 
                          value={task.assignee}
                          onChange={(e) => handleUpdateTask(task.id, 'assignee', e.target.value)}
                          className={`text-sm border-none bg-transparent focus:ring-0 cursor-pointer ${task.assignee === 'Unassigned' ? 'text-amber-600 font-bold italic' : 'text-slate-700 font-medium'}`}
                        >
                          {staffList.map(staff => (
                            <option key={staff} value={staff}>{staff}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    
                    {/* Status Dropdown / Badge */}
                    <td className="px-6 py-4">
                      <select 
                        value={task.status}
                        onChange={(e) => handleUpdateTask(task.id, 'status', e.target.value)}
                        className="text-sm font-medium rounded border border-slate-300 py-1 pl-2 pr-8 focus:ring-brand-500 focus:border-brand-500 bg-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <div className="mt-2">{getStatusBadge(task.status)}</div>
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
