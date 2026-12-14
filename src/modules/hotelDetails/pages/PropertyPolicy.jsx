import { useState, useEffect } from 'react';
import { Loader2, Save } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function PropertyPolicy() {
  const [activeTab, setActiveTab] = useState('PROPERTY POLICY');
  const [formData, setFormData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchPolicy = async () => {
      try {
        setIsLoading(true);
        const data = await hotelDetailsService.getPropertyPolicy();
        setFormData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPolicy();
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: { ...prev[field], [item]: !prev[field][item] }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await hotelDetailsService.updatePropertyPolicy(formData);
      alert('Policies updated successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-24 text-sky-500"><Loader2 className="w-10 h-10 animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Property Policy</h1>
        <p className="text-sm text-slate-500 mt-1">Configure your hotel's rules, check-in timings, and guest expectations.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* TABS */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-sm font-bold text-slate-500">
          {['PROPERTY POLICY', 'CANCELLATION POLICY', 'TERMS & CONDITIONS'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-center transition-colors ${
                activeTab === tab ? 'bg-white text-teal-500 border-t-2 border-teal-500' : 'hover:bg-slate-100 border-t-2 border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        {activeTab === 'PROPERTY POLICY' && (
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              
              {/* LEFT COLUMN */}
              <div className="space-y-6">
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Transport Policies</label>
                  <select value={formData.transportPolicy} onChange={e => handleChange('transportPolicy', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Paid transportation on call</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Smoking Policies</label>
                  <select value={formData.smokingPolicy} onChange={e => handleChange('smokingPolicy', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Allowed</option>
                    <option>Not-Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Liquor Policies</label>
                  <select value={formData.liquorPolicy} onChange={e => handleChange('liquorPolicy', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Allowed</option>
                    <option>Not-Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Pets Policy</label>
                  <select value={formData.petsPolicy} onChange={e => handleChange('petsPolicy', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Allowed</option>
                    <option>Not-Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Currency</label>
                  <select value={formData.currency} onChange={e => handleChange('currency', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Rupee</option>
                    <option>USD</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Kids Free Upto</label>
                  <select value={formData.kidsFreeUpto} onChange={e => handleChange('kidsFreeUpto', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>3 Yr</option>
                    <option>5 Yr</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Consider Kids Upto</label>
                  <select value={formData.considerKidsUpto} onChange={e => handleChange('considerKidsUpto', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>5 Yr</option>
                    <option>12 Yr</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Senior citizen discount</label>
                  <div className="w-2/3 flex space-x-4">
                    <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="senior" checked={formData.seniorCitizenDiscount === 'Yes'} onChange={() => handleChange('seniorCitizenDiscount', 'Yes')} className="mr-2 text-sky-500" /> Yes</label>
                    <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="senior" checked={formData.seniorCitizenDiscount === 'No'} onChange={() => handleChange('seniorCitizenDiscount', 'No')} className="mr-2 text-sky-500" /> No</label>
                  </div>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Food preference</label>
                  <div className="w-2/3 flex space-x-4">
                    {['Vegetarian', 'Non Veg', 'other'].map(pref => (
                      <label key={pref} className="flex items-center text-sm cursor-pointer">
                        <input type="checkbox" checked={formData.foodPreference[pref]} onChange={() => handleCheckboxChange('foodPreference', pref)} className="mr-2 rounded text-sky-500" /> {pref}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-6">
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Pay at hotel</label>
                  <select value={formData.payAtHotel} onChange={e => handleChange('payAtHotel', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Not-Allowed</option>
                    <option>Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Multi Language</label>
                  <select value={formData.multiLanguage} onChange={e => handleChange('multiLanguage', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Foreigner Allowed</label>
                  <select value={formData.foreignerAllowed} onChange={e => handleChange('foreignerAllowed', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Allowed</option>
                    <option>Not-Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Late checkout</label>
                  <select value={formData.lateCheckout} onChange={e => handleChange('lateCheckout', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Not Allowed</option>
                    <option>Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Early checkin</label>
                  <select value={formData.earlyCheckin} onChange={e => handleChange('earlyCheckin', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500">
                    <option>Not Allowed</option>
                    <option>Allowed</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Today Block Period</label>
                  <input type="time" value={formData.todayBlockPeriod} onChange={e => handleChange('todayBlockPeriod', e.target.value)} className="w-2/3 border border-slate-300 rounded px-3 py-1.5 text-sm focus:ring-sky-500 focus:border-sky-500" />
                </div>
                
                {/* Timings Section */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center mb-4">
                    <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Check In/Out Policy</label>
                    <div className="w-2/3 flex space-x-6">
                      <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="policy" checked={formData.checkInOutPolicy === 'Yes'} onChange={() => handleChange('checkInOutPolicy', 'Yes')} className="mr-2 text-sky-500" /> Yes</label>
                      <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="policy" checked={formData.checkInOutPolicy === 'No'} onChange={() => handleChange('checkInOutPolicy', 'No')} className="mr-2 text-sky-500" /> No</label>
                    </div>
                  </div>
                  <div className="flex items-center mb-4">
                    <label className="w-1/3 text-sm text-slate-600 text-right pr-4"></label>
                    <div className="w-2/3 flex space-x-6">
                      <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="timeFormat" checked={formData.checkInType === '24 Hour'} onChange={() => handleChange('checkInType', '24 Hour')} className="mr-2 text-sky-500" /> 24 Hour</label>
                      <label className="flex items-center text-sm cursor-pointer"><input type="radio" name="timeFormat" checked={formData.checkInType === 'After Noon'} onChange={() => handleChange('checkInType', 'After Noon')} className="mr-2 text-sky-500" /> After Noon</label>
                    </div>
                  </div>
                  
                  <div className="flex items-center mb-4">
                    <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Check In Time</label>
                    <div className="w-2/3 flex space-x-2">
                      <select value={formData.checkInTimeHour} onChange={e => handleChange('checkInTimeHour', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>12</option><option>01</option></select>
                      <select value={formData.checkInTimeMin} onChange={e => handleChange('checkInTimeMin', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>00</option><option>30</option></select>
                      <select value={formData.checkInTimeAmPm} onChange={e => handleChange('checkInTimeAmPm', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>AM</option><option>PM</option></select>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <label className="w-1/3 text-sm text-slate-600 text-right pr-4">Check Out Time</label>
                    <div className="w-2/3 flex space-x-2">
                      <select value={formData.checkOutTimeHour} onChange={e => handleChange('checkOutTimeHour', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>10</option><option>11</option></select>
                      <select value={formData.checkOutTimeMin} onChange={e => handleChange('checkOutTimeMin', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>00</option><option>30</option></select>
                      <select value={formData.checkOutTimeAmPm} onChange={e => handleChange('checkOutTimeAmPm', e.target.value)} className="border border-slate-300 rounded px-2 py-1.5 text-sm"><option>AM</option><option>PM</option></select>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-8 flex justify-end pt-6 border-t border-slate-200">
              <button type="submit" disabled={isSaving} className="flex items-center px-8 py-2.5 bg-sky-400 text-white rounded text-sm font-bold hover:bg-sky-500 transition-colors disabled:opacity-50 shadow-sm">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Update'}
              </button>
            </div>
          </form>
        )}

        {/* PLACEHOLDERS */}
        {activeTab !== 'PROPERTY POLICY' && (
          <div className="p-24 text-center text-slate-400">
            <p>Configuration panel for {activeTab} will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
