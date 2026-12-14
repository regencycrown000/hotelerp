import { useState, useEffect } from 'react';
import { Loader2, Ban, CalendarDays, Save } from 'lucide-react';
import { rateManagementService } from '../../../services/rateManagementService';

export default function MlosStopSell() {
  const [restrictionData, setRestrictionData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Generate 14 days for the X-Axis headers
  const dateHeaders = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      full: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' })
    };
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await rateManagementService.getMlosStopSell();
        setRestrictionData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await rateManagementService.updateRestrictions(restrictionData);
      alert('Restrictions saved successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto h-[calc(100vh-100px)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">MLOS & Stop Sell</h1>
          <p className="text-sm text-slate-500 mt-1">Control booking restrictions and minimum length of stay requirements.</p>
        </div>
        
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-slate-800 text-white text-sm font-bold rounded shadow-sm hover:bg-slate-900">
            Bulk Update
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center px-4 py-2 bg-brand-600 text-white text-sm font-bold rounded shadow-sm hover:bg-brand-700 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 flex-1 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>
        ) : (
          <div className="flex-1 overflow-auto relative custom-scrollbar p-4">
            {restrictionData.map((room) => (
              <div key={room.roomId} className="mb-8 border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                
                <div className="bg-slate-100 p-3 border-b border-slate-300 text-sm font-bold text-slate-800 flex items-center">
                  <Ban className="w-4 h-4 mr-2 text-slate-500" /> {room.roomName}
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className="bg-slate-700 text-white text-left p-3 font-bold border-r border-slate-800 sticky left-0 z-10 min-w-[150px]">
                          Restriction Type
                        </th>
                        {dateHeaders.map(date => (
                          <th key={date.full} className="bg-slate-600 text-white border-r border-slate-700 min-w-[90px] p-2 text-center">
                            <div className="text-[10px] uppercase font-bold tracking-wider">{date.dateNum}</div>
                            <div className="text-[10px] uppercase">{date.month}</div>
                            <div className="text-[10px] uppercase opacity-80">{date.dayName}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      
                      {/* STOP SELL ROW */}
                      <tr className="hover:bg-slate-50 border-b border-slate-100">
                        <td className="p-3 font-bold text-red-700 border-r border-slate-200 sticky left-0 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10 flex items-center h-[52px]">
                          <Ban className="w-3.5 h-3.5 mr-1.5" /> Stop Sell
                        </td>
                        {dateHeaders.map(date => {
                          const isStopped = room.restrictions[date.full].stopSell;
                          return (
                            <td key={`stop-${date.full}`} className="border-r border-slate-100 p-2 text-center bg-red-50/30">
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" defaultChecked={isStopped} className="sr-only peer" />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                              </label>
                            </td>
                          );
                        })}
                      </tr>

                      {/* MLOS ROW */}
                      <tr className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-blue-700 border-r border-slate-200 sticky left-0 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10 flex items-center h-[52px]">
                          <CalendarDays className="w-3.5 h-3.5 mr-1.5" /> Min. Stay (MLOS)
                        </td>
                        {dateHeaders.map(date => (
                          <td key={`mlos-${date.full}`} className="border-r border-slate-100 p-2 text-center bg-blue-50/30">
                            <input 
                              type="number" 
                              min="1"
                              defaultValue={room.restrictions[date.full].mlos}
                              className="w-12 text-center py-1 text-xs border border-slate-300 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                        ))}
                      </tr>

                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
