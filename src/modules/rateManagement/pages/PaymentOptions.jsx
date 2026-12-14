import { useState, useEffect } from 'react';
import { Loader2, Info, CreditCard } from 'lucide-react';
import { rateManagementService } from '../../../services/rateManagementService';

export default function PaymentOptions() {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    discountOn: 'Booking Engine',
    chargePercentage: '',
    discountPercentage: ''
  });

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setIsLoading(true);
        const data = await rateManagementService.getPaymentOptions();
        setOptions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await rateManagementService.createPaymentOption(formData);
      alert('Payment Option successfully created!');
      setFormData({ discountOn: 'Booking Engine', chargePercentage: '', discountPercentage: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Payment Options</h1>
        <p className="text-sm text-slate-500 mt-1">Configure upfront charge rules and associated payment discounts.</p>
      </div>

      <div className="space-y-8">
        
        {/* ADD PAYMENT OPTION FORM */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
              <CreditCard className="w-4 h-4 mr-2 text-slate-500" />
              PAYMENT OPTION APPLY FOR THIS HOTEL
            </h2>
          </div>
          
          <div className="p-6">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount On</label>
                  <select 
                    value={formData.discountOn}
                    onChange={(e) => setFormData({...formData, discountOn: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 bg-white"
                  >
                    <option>Booking Engine</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Percentage Of Amount You Want To Charge</label>
                  <input 
                    type="number" 
                    required
                    value={formData.chargePercentage}
                    onChange={(e) => setFormData({...formData, chargePercentage: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Percentage Of Discount You Want To Give</label>
                  <input 
                    type="number" 
                    placeholder="Discount Rate in %"
                    value={formData.discountPercentage}
                    onChange={(e) => setFormData({...formData, discountPercentage: e.target.value})}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500"
                  />
                </div>
                <div>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex justify-center items-center px-4 py-2 bg-sky-400 text-white rounded text-sm font-bold hover:bg-sky-500 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Discount'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* ADDED PAYMENT OPTIONS LIST */}
        <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              PAYMENT OPTION ADDED FOR HOTEL
            </h2>
          </div>
          
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 text-brand-600 animate-spin" /></div>
            ) : options.length === 0 ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-700 p-4 rounded text-sm flex items-center">
                <Info className="w-4 h-4 mr-2" /> No Record added in system
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Platform</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Charge %</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-700">Discount %</th>
                      <th className="px-6 py-3 text-right text-xs font-bold text-slate-700">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {/* Render active options here later */}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
