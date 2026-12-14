import { useState, useEffect } from 'react';
import { Loader2, ClipboardCheck, Check, X, AlertCircle, Search } from 'lucide-react';
import { housekeepingService } from '../../../services/housekeepingService';

export default function RoomInspection() {
  const [inspections, setInspections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const fetchInspections = async () => {
      try {
        setIsLoading(true);
        const data = await housekeepingService.getRoomsForInspection();
        setInspections(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInspections();
  }, []);

  const handleInspection = async (id, result) => {
    const notes = result === 'Fail' ? prompt("Please enter the reason for failing this inspection:") : "";
    
    // If they cancel the prompt on a fail, abort the action
    if (result === 'Fail' && notes === null) return;

    setProcessingId(id);
    try {
      await housekeepingService.submitInspectionResult(id, result, notes);
      // Remove the processed room from the list
      setInspections(prev => prev.filter(ins => ins.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredInspections = inspections.filter(ins => 
    ins.roomNo.includes(searchTerm) || 
    ins.cleanedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Room Inspection</h1>
          <p className="text-sm text-slate-500 mt-1">Quality assurance checks for recently cleaned rooms.</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <div className="relative max-w-sm w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by room or staff name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-brand-500"
            />
          </div>
          <div className="text-sm font-bold text-slate-600 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
            Pending Inspections: <span className="text-brand-600">{inspections.length}</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-brand-600 animate-spin" /></div>
        ) : filteredInspections.length === 0 ? (
          <div className="p-16 text-center">
            <ClipboardCheck className="w-12 h-12 mx-auto text-emerald-400 mb-3" />
            <h3 className="text-lg font-medium text-slate-900">All Caught Up!</h3>
            <p className="text-slate-500 text-sm mt-1">There are no rooms currently awaiting inspection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Room Details</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Cleaned By</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Time Finished</th>
                  <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right">Inspection Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInspections.map((ins) => (
                  <tr key={ins.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-base">Room {ins.roomNo}</div>
                      <div className="text-xs text-slate-500">{ins.category}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{ins.cleanedBy}</td>
                    <td className="px-6 py-4 text-slate-600">{ins.timeFinished}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-3">
                        <button 
                          onClick={() => handleInspection(ins.id, 'Fail')}
                          disabled={processingId === ins.id}
                          className="flex items-center px-3 py-1.5 bg-white border border-red-200 text-red-600 rounded hover:bg-red-50 hover:border-red-300 font-bold text-xs transition-colors disabled:opacity-50"
                        >
                          {processingId === ins.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><X className="w-3.5 h-3.5 mr-1" /> Fail / Reclean</>}
                        </button>
                        
                        <button 
                          onClick={() => handleInspection(ins.id, 'Pass')}
                          disabled={processingId === ins.id}
                          className="flex items-center px-4 py-1.5 bg-emerald-500 text-white rounded hover:bg-emerald-600 font-bold text-xs shadow-sm transition-colors disabled:opacity-50"
                        >
                          {processingId === ins.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Check className="w-3.5 h-3.5 mr-1" /> Approve & Ready</>}
                        </button>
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
