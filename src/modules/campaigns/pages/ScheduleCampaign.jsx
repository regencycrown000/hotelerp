import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Megaphone, Image as ImageIcon } from 'lucide-react';
import { campaignService } from '../../../services/campaignService';

export default function ScheduleCampaign() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    type: 'Email',
    targetAudience: 'All Guests',
    startDate: '',
    endDate: '',
    budget: 0,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await campaignService.createCampaign(formData);
      // Redirect back to the main branding/campaign list on success
      navigate('/campaigns'); 
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Schedule Campaign</h1>
          <p className="text-sm text-slate-500 mt-1">Configure details, upload assets, and set your marketing timeline.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-md border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-6 space-y-8">
          
          {/* Core Details */}
          <section>
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center">
              <Megaphone className="w-5 h-5 mr-2 text-brand-600"/> Campaign Setup
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Campaign Title *</label>
                <input 
                  required 
                  type="text" 
                  placeholder="e.g., Summer Spa Package Preview"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Asset & Campaign Type *</label>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value="Email">Email Marketing</option>
                  <option value="Social">Social Media Mockup</option>
                  <option value="Website Banner">Website Banner</option>
                  <option value="Package">Premium Package</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Target Audience</label>
                <input 
                  type="text" 
                  placeholder="e.g., VIP Guests, Past Visitors"
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500" 
                />
              </div>
            </div>
          </section>

          {/* Timeline & Budget */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                <input 
                  type="date" 
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                <input 
                  type="date" 
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Allocated Budget ($)</label>
                <input 
                  type="number" 
                  min="0" 
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) => setFormData({...formData, budget: e.target.value})}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500 focus:border-brand-500" 
                />
              </div>
            </div>
          </section>

          {/* Asset Upload Placeholder */}
          <section className="border-t border-slate-100 pt-6">
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50">
                <ImageIcon className="w-8 h-8 mx-auto text-slate-400 mb-3" />
                <p className="text-sm font-medium text-slate-700">Upload Product Mockups & Photography</p>
                <p className="text-xs text-slate-500 mt-1">Drag and drop assets here (File upload logic coming in next phase)</p>
            </div>
          </section>

        </div>
        
        <div className="bg-slate-50 p-6 border-t border-slate-200 flex justify-end space-x-4">
          <button 
            type="button" 
            onClick={() => navigate(-1)} 
            className="px-6 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="flex items-center px-6 py-2 bg-brand-600 rounded-md text-sm font-medium text-white hover:bg-brand-700 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Schedule & Save
          </button>
        </div>
      </form>
    </div>
  );
}
