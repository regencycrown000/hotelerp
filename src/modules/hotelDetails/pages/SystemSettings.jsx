import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function SystemSettings() {
  const [settings, setSettings] = useState({ leftColumn: [], rightColumn: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [updatingKey, setUpdatingKey] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        const data = await hotelDetailsService.getSystemSettings();
        setSettings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleToggle = async (column, index, key, currentValue) => {
    const newValue = !currentValue;
    setUpdatingKey(key);
    
    // Optimistic UI update
    const newSettings = { ...settings };
    newSettings[column][index].value = newValue;
    setSettings(newSettings);

    try {
      await hotelDetailsService.updateSystemSetting(key, newValue);
    } catch (err) {
      alert("Failed to update setting.");
      // Revert on failure
      newSettings[column][index].value = currentValue;
      setSettings(newSettings);
    } finally {
      setUpdatingKey(null);
    }
  };

  const SettingRow = ({ item, index, column }) => (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors px-2">
      <div className="flex items-center space-x-3 pr-4">
        <span className="text-sm font-medium text-slate-700">{item.label}</span>
        {item.hasUpdate && (
          <button className="px-2.5 py-1 bg-sky-400 text-white text-[10px] font-bold rounded shadow-sm hover:bg-sky-500 transition-colors">
            Update
          </button>
        )}
      </div>
      
      {/* Custom Yes/No Toggle */}
      <div className="flex shrink-0 border border-slate-200 rounded overflow-hidden shadow-sm">
        <button
          onClick={() => handleToggle(column, index, item.key, item.value)}
          disabled={updatingKey === item.key}
          className={`px-3 py-1.5 text-xs font-bold transition-colors ${
            item.value 
              ? 'bg-[#39cabb] text-white' 
              : 'bg-white text-slate-400 hover:bg-slate-50'
          }`}
        >
          Yes
        </button>
        <button
          onClick={() => handleToggle(column, index, item.key, item.value)}
          disabled={updatingKey === item.key}
          className={`px-3 py-1.5 text-xs font-bold transition-colors ${
            !item.value 
              ? 'bg-slate-400 text-white' 
              : 'bg-white text-slate-400 hover:bg-slate-50'
          }`}
        >
          No
        </button>
      </div>
    </div>
  );

  if (isLoading) {
    return <div className="flex justify-center p-24 text-teal-500"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Configure global operational flags and Booking Engine behaviors.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Settings</h2>
          </div>
          <div className="p-4">
            {settings.leftColumn.map((item, index) => (
              <SettingRow key={item.key} item={item} index={index} column="leftColumn" />
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Settings</h2>
          </div>
          <div className="p-4">
            {settings.rightColumn.map((item, index) => (
              <SettingRow key={item.key} item={item} index={index} column="rightColumn" />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
