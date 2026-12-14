import { useState, useEffect } from 'react';
import { Megaphone, Image as ImageIcon, Layout, Plus, Loader2, Calendar } from 'lucide-react';
import { campaignService } from '../../../services/campaignService';

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const liveData = await campaignService.getAllCampaigns();
        setCampaigns(liveData);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Brand & Campaigns</h1>
          <p className="text-sm text-slate-500 mt-1">Manage promotional rollouts, premium package photography, and mockup designs.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-medium text-white hover:bg-brand-700 shadow-sm transition-colors">
          <Plus className="w-4 h-4 mr-2" /> New Campaign
        </button>
      </div>

      {/* Brand Assets Quick-Access Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 flex items-center hover:shadow-md transition-shadow cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mr-4">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Package Photography</h3>
            <p className="text-xs text-slate-500 mt-0.5">Upload and manage high-res images for offers.</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 flex items-center hover:shadow-md transition-shadow cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-pink-50 flex items-center justify-center text-pink-600 mr-4">
            <Layout className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Product Mockups</h3>
            <p className="text-xs text-slate-500 mt-0.5">Organize visual designs for email and social layouts.</p>
          </div>
        </div>
      </div>

      {/* Active Campaigns Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden mt-6">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center">
          <Megaphone className="w-4 h-4 text-slate-400 mr-2" />
          <h2 className="text-sm font-bold text-slate-700">Active Marketing Campaigns</h2>
        </div>
        
        {isLoading ? (
          <div className="p-12 flex justify-center text-brand-600">
             <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : error ? (
          <div className="p-6 text-center text-red-500 bg-red-50">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-white">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Campaign Title</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Timeline</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Budget</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-900">{campaign.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">Target: {campaign.target_audience}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {campaign.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-600">
                        <Calendar className="w-3 h-3 mr-2 text-slate-400" />
                        {campaign.start_date} <span className="mx-1 text-slate-400">-</span> {campaign.end_date}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                      ${parseFloat(campaign.budget).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        campaign.status === 'Active' ? 'bg-green-100 text-green-800' : 
                        campaign.status === 'Completed' ? 'bg-slate-100 text-slate-800' : 
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {campaign.status}
                      </span>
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
