import { useState, useEffect } from 'react';
import { Plus, Award, Target, BarChart2, Gift, Mail, MessageSquare, Star } from 'lucide-react';

export default function CRM() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState('Campaigns');
  const [campaigns, setCampaigns] = useState([]);

  // --- DEFAULT DATA ---
  const defaultCampaigns = [
    { id: 'CMP-1', name: 'Autumn Escapes Promo', target: 'Past Guests (12 months)', type: 'Email', status: 'Active', sent: 1200, clicks: 340 },
    { id: 'CMP-2', name: 'Platinum Spa Upgrade', target: 'Platinum Loyalty Members', type: 'SMS', status: 'Scheduled', sent: 0, clicks: 0 },
    { id: 'CMP-3', name: 'Corporate Re-engagement', target: 'Corporate Travelers', type: 'Email', status: 'Completed', sent: 430, clicks: 112 }
  ];

  const recentFeedback = [
    { id: 1, guest: 'Michael Lee', rating: 5, comment: '"Excellent front desk service during late check-in."', date: '2026-08-17' },
    { id: 2, guest: 'Emma Thomas', rating: 4, comment: '"Room was great, but the Wi-Fi was a bit slow in the evening."', date: '2026-08-16' }
  ];

  // --- LIFECYCLE ---
  useEffect(() => {
    // Load campaigns from local storage to keep it dynamic if you add a "Create Campaign" form later
    const savedCampaigns = JSON.parse(localStorage.getItem('global_campaigns'));
    if (savedCampaigns && savedCampaigns.length > 0) {
      setCampaigns(savedCampaigns);
    } else {
      setCampaigns(defaultCampaigns);
      localStorage.setItem('global_campaigns', JSON.stringify(defaultCampaigns));
    }
  }, []);

  // --- UTILS ---
  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return 'bg-emerald-100 text-emerald-800';
      case 'Scheduled': return 'bg-amber-100 text-amber-800';
      case 'Completed': return 'bg-slate-200 text-slate-700';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} className={`w-3.5 h-3.5 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
    ));
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">CRM & Marketing</h1>
          <p className="text-sm text-slate-500 mt-1">Manage guest segments, loyalty tiers, and marketing campaigns.</p>
        </div>
        <button 
          onClick={() => alert("This will navigate to the Create Campaign page!")}
          className="flex items-center px-4 py-2 bg-[#1a1a2e] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-[#111122] transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" /> New Campaign
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Loyalty Members</p>
            <h3 className="text-2xl font-bold text-slate-900">1245</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Award className="w-5 h-5" />
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Active Campaigns</p>
            <h3 className="text-2xl font-bold text-slate-900">3</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
            <Target className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Avg. Open Rate</p>
            <h3 className="text-2xl font-bold text-slate-900">28.4%</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <BarChart2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Upcoming Birthdays</p>
            <h3 className="text-2xl font-bold text-slate-900">12</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-fuchsia-50 flex items-center justify-center text-fuchsia-600">
            <Gift className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Area: Tabs & Table */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          
          {/* Tabs */}
          <div className="flex border-b border-slate-200 px-2 bg-slate-50">
            {['Campaigns', 'Guest Segments'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab 
                    ? 'border-[#000082] text-[#000082]' 
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab === 'Campaigns' ? 'Marketing Campaigns' : tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-x-auto">
            {activeTab === 'Campaigns' ? (
              <table className="min-w-full text-sm text-left border-collapse">
                <thead className="bg-white border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Campaign</th>
                    <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-center">Status</th>
                    <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Sent</th>
                    <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Clicks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {campaigns.map(camp => (
                    <tr key={camp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {camp.type === 'Email' ? (
                            <Mail className="w-4 h-4 text-slate-400 mr-3" />
                          ) : (
                            <MessageSquare className="w-4 h-4 text-slate-400 mr-3" />
                          )}
                          <div>
                            <div className="font-bold text-slate-900">{camp.name}</div>
                            <div className="text-xs text-slate-500">{camp.target}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-wide ${getStatusColor(camp.status)}`}>
                          {camp.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-700">{camp.sent}</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-700">{camp.clicks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-slate-500">
                Guest Segment builder will appear here.
              </div>
            )}
          </div>
        </div>

        {/* Right Area: Feedback Sidebar */}
        <div className="xl:col-span-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h3 className="font-bold text-slate-900 text-sm">Recent Feedback</h3>
            <button className="text-xs font-bold text-[#000082] hover:underline">View All</button>
          </div>
          
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {recentFeedback.map(fb => (
              <div key={fb.id} className="bg-slate-50 border border-slate-100 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-slate-900 text-sm">{fb.guest}</h4>
                  <div className="flex gap-0.5">
                    {renderStars(fb.rating)}
                  </div>
                </div>
                <p className="text-sm text-slate-600 italic mb-3">{fb.comment}</p>
                <div className="text-xs text-slate-400 font-medium text-right">
                  {fb.date}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
