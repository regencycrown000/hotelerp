import { useState, useEffect } from 'react';
import { Loader2, Save, Building2, Calculator, Clock, CheckCircle2 } from 'lucide-react';
import { managementService } from '../../../services/managementService';

export default function SettingsDashboard() {
  const [activeTab, setActiveTab] = useState('property');
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        const data = await managementService.getSettings();
        setSettings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await managementService.updateSettings(settings);
      alert('System settings updated securely!');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  if (isLoading || !settings) {
    return <div className="flex justify-center p-24 text-[#000082]"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Configure global property details, taxation rules, and operational defaults.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center px-6 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-md disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
          Save Configurations
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        
        {/* TABS SIDEBAR */}
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('property')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'property' ? 'bg-white text-[#000082] shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Building2 className="w-4 h-4 mr-3" /> Property Details
          </button>
          <button 
            onClick={() => setActiveTab('financial')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'financial' ? 'bg-white text-[#000082] shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Calculator className="w-4 h-4 mr-3" /> Financial & Taxes
          </button>
          <button 
            onClick={() => setActiveTab('operations')}
            className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'operations' ? 'bg-white text-[#000082] shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Clock className="w-4 h-4 mr-3" /> Operations Setup
          </button>
        </div>

        {/* SETTINGS FORMS */}
        <div className="flex-1 p-8">
          
          {/* PROPERTY TAB */}
          {activeTab === 'property' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Property Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Registered Hotel Name</label>
                  <input type="text" value={settings.property.hotelName} onChange={(e) => handleInputChange('property', 'hotelName', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Public Email Address</label>
                  <input type="email" value={settings.property.email} onChange={(e) => handleInputChange('property', 'email', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Front Desk Phone</label>
                  <input type="tel" value={settings.property.phone} onChange={(e) => handleInputChange('property', 'phone', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Physical Address (Appears on Invoices)</label>
                  <textarea rows="3" value={settings.property.address} onChange={(e) => handleInputChange('property', 'address', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]"></textarea>
                </div>
              </div>
            </div>
          )}

          {/* FINANCIAL TAB */}
          {activeTab === 'financial' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Taxation & Currency</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default Currency</label>
                  <input type="text" disabled value={settings.financial.currency} className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-lg px-4 py-2.5 text-sm cursor-not-allowed" />
                  <p className="text-[10px] text-slate-400 mt-1">Currency is locked to INR system-wide.</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">GST Registration Number</label>
                  <input type="text" value={settings.financial.gstNumber} onChange={(e) => handleInputChange('financial', 'gstNumber', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082] uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default Room Tax (%)</label>
                  <input type="number" value={settings.financial.roomTaxRate} onChange={(e) => handleInputChange('financial', 'roomTaxRate', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default F&B / POS Tax (%)</label>
                  <input type="number" value={settings.financial.foodTaxRate} onChange={(e) => handleInputChange('financial', 'foodTaxRate', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
              </div>
            </div>
          )}

          {/* OPERATIONS TAB */}
          {activeTab === 'operations' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Daily Operations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">System Timezone</label>
                  <select value={settings.operations.timezone} onChange={(e) => handleInputChange('operations', 'timezone', e.target.value)} className="w-full border border-slate-300 bg-white rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]">
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Standard Check-In Time</label>
                  <input type="time" value={settings.operations.checkInTime} onChange={(e) => handleInputChange('operations', 'checkInTime', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Standard Check-Out Time</label>
                  <input type="time" value={settings.operations.checkOutTime} onChange={(e) => handleInputChange('operations', 'checkOutTime', e.target.value)} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]" />
                </div>
                <div className="md:col-span-2 mt-4">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" checked={settings.operations.nightAuditWarning} onChange={(e) => handleInputChange('operations', 'nightAuditWarning', e.target.checked)} />
                      <div className={`block w-10 h-6 rounded-full transition-colors ${settings.operations.nightAuditWarning ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                      <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.operations.nightAuditWarning ? 'transform translate-x-4' : ''}`}></div>
                    </div>
                    <div className="ml-3 text-sm font-bold text-slate-700">Require Pre-Audit Checklist Completion</div>
                  </label>
                  <p className="text-xs text-slate-500 mt-1 ml-14">If enabled, the Night Audit cannot be executed until all pending tasks are cleared.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
