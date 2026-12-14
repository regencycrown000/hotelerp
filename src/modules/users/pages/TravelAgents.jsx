import { useState, useEffect } from 'react';
import { Loader2, Search, Plus, Briefcase, Mail, Phone, Percent } from 'lucide-react';
import { userService } from '../../../services/userService';

export default function TravelAgents() {
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '', contact: '', email: '', phone: '', commission: '', status: 'Active'
  });

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setIsLoading(true);
        const data = await userService.getTravelAgents();
        setAgents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAgents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await userService.addTravelAgent(formData);
      alert('Travel Agent successfully registered!');
      
      const newAgent = {
        id: `TA-${Math.floor(Math.random() * 1000)}`,
        ...formData
      };
      
      setAgents(prev => [newAgent, ...prev]);
      setFormData({ name: '', contact: '', email: '', phone: '', commission: '', status: 'Active' });
      setShowAddForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAgents = agents.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Travel Agents (B2B)</h1>
          <p className="text-sm text-slate-500 mt-1">Manage corporate booking partners and commission percentages.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-5 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel Registration' : <><Plus className="w-4 h-4 mr-2" /> Register Travel Agent</>}
        </button>
      </div>

      {/* REGISTRATION FORM */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Agent Details</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Agency Name *</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. MakeMyTrip B2B" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person</label>
              <input type="text" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. Rahul Verma" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">Commission (%) *</label>
              <input type="number" required min="0" max="100" value={formData.commission} onChange={e => setFormData({...formData, commission: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. 15" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082] bg-white">
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
              <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="agent@travel.com" />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="+91..." />
            </div>
            <div className="lg:col-span-1 flex items-end pt-2">
              <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center px-6 py-2.5 bg-emerald-600 text-white rounded text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />} Save Agent
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Search */}
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by agency name, contact, or email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : filteredAgents.length === 0 ? (
          <div className="p-24 text-center">
            <Briefcase className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm mt-1">No Travel Agents found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Agency / ID</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Contact Details</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Commission</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredAgents.map(agent => (
                  <tr key={agent.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{agent.name}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{agent.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-700">{agent.contact}</div>
                      <div className="text-xs text-slate-500 flex flex-col gap-1 mt-1">
                        <span className="flex items-center"><Mail className="w-3 h-3 mr-1" /> {agent.email}</span>
                        <span className="flex items-center"><Phone className="w-3 h-3 mr-1" /> {agent.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="flex items-center font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full w-fit">
                        {agent.commission} <Percent className="w-3 h-3 ml-0.5" />
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        agent.status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {agent.status}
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
