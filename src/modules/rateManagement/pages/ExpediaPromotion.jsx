import { useState, useEffect } from 'react';
import { Loader2, Plus, Globe, Percent } from 'lucide-react';
import { rateManagementService } from '../../../services/rateManagementService';

export default function ExpediaPromotion() {
  const [promotions, setPromotions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    promoName: '',
    discountPercentage: '',
    travelStartDate: '',
    travelEndDate: '',
    bookingStartDate: '',
    bookingEndDate: '',
    audienceTarget: 'All Travelers',
    minimumStay: 1
  });

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        setIsLoading(true);
        const data = await rateManagementService.getExpediaPromotions();
        setPromotions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPromos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await rateManagementService.createExpediaPromotion(formData);
      alert('Expedia Promotion mapped and created!');
      setFormData({
        promoName: '', discountPercentage: '', travelStartDate: '', travelEndDate: '', 
        bookingStartDate: '', bookingEndDate: '', audienceTarget: 'All Travelers', minimumStay: 1
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Expedia Promotion</h1>
        <p className="text-sm text-slate-500 mt-1">Push targeted campaigns and discounts directly to Expedia Group channels.</p>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 bg-[#000082] p-4 flex items-center">
          <Globe className="w-5 h-5 text-yellow-400 mr-2" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Create Expedia Campaign
          </h2>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Campaign Basics */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Promotion Name *</label>
                  <input type="text" required placeholder="e.g. Summer Members Deal" value={formData.promoName} onChange={e => setFormData({...formData, promoName: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount Percentage *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Percent className="h-4 w-4 text-slate-400" />
                    </div>
                    <input type="number" required min="1" max="99" value={formData.discountPercentage} onChange={e => setFormData({...formData, discountPercentage: e.target.value})} className="w-full border border-slate-300 rounded pl-10 pr-3 py-2 text-sm focus:ring-blue-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Audience Targeting</label>
                  <select value={formData.audienceTarget} onChange={e => setFormData({...formData, audienceTarget: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500 bg-white">
                    <option>All Travelers</option>
                    <option>Members Only</option>
                    <option>Mobile App Users</option>
                  </select>
                </div>
              </div>

              {/* Date Windows */}
              <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Travel Start Date</label>
                    <input type="date" required value={formData.travelStartDate} onChange={e => setFormData({...formData, travelStartDate: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Travel End Date</label>
                    <input type="date" required value={formData.travelEndDate} onChange={e => setFormData({...formData, travelEndDate: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 mt-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Booking Start Date</label>
                    <input type="date" value={formData.bookingStartDate} onChange={e => setFormData({...formData, bookingStartDate: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Booking End Date</label>
                    <input type="date" value={formData.bookingEndDate} onChange={e => setFormData({...formData, bookingEndDate: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-blue-500" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200">
              <button type="submit" disabled={isSubmitting} className="flex items-center px-6 py-2 bg-[#000082] text-white rounded text-sm font-bold hover:bg-blue-900 transition-colors disabled:opacity-50">
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                Push to Expedia
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Active Promotions Table */}
      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Expedia Campaigns</h2>
        </div>
        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 text-[#000082] animate-spin" /></div>
          ) : promotions.length === 0 ? (
            <div className="text-center text-slate-500 p-8">No active Expedia campaigns found.</div>
          ) : (
            <div>{/* Map existing promotions here */}</div>
          )}
        </div>
      </div>
    </div>
  );
}
