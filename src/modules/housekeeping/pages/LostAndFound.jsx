import { useState, useEffect } from 'react';
import { Loader2, Search, Plus, PackageSearch, CheckCircle2, Trash2, Box } from 'lucide-react';
import { housekeepingService } from '../../../services/housekeepingService';

export default function LostAndFound() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('In Storage');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    location: '', description: '', foundBy: '', guestContacted: 'No', status: 'In Storage'
  });

  useEffect(() => {
    const fetchItems = async () => {
      try {
        setIsLoading(true);
        const data = await housekeepingService.getLostFoundItems();
        setItems(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await housekeepingService.logItem(formData);
      alert('Item successfully logged in the vault!');
      
      const newItem = {
        id: `LF-${Math.floor(Math.random() * 10000)}`,
        dateFound: new Date().toISOString().split('T')[0],
        ...formData
      };
      
      setItems(prev => [newItem, ...prev]);
      setFormData({ location: '', description: '', foundBy: '', guestContacted: 'No', status: 'In Storage' });
      setShowAddForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'In Storage': return <span className="flex items-center text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-200"><Box className="w-3.5 h-3.5 mr-1" /> Storage</span>;
      case 'Returned': return <span className="flex items-center text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Returned</span>;
      case 'Discarded': return <span className="flex items-center text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full text-xs font-bold border border-slate-200"><Trash2 className="w-3.5 h-3.5 mr-1" /> Discarded</span>;
      default: return status;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Lost & Found Ledger</h1>
          <p className="text-sm text-slate-500 mt-1">Track forgotten items, secure storage, and guest returns.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-5 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel Entry' : <><Plus className="w-4 h-4 mr-2" /> Log Found Item</>}
        </button>
      </div>

      {/* LOG ITEM FORM */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Item Details</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Item Description *</label>
              <input type="text" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. Apple AirPods Pro" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Found Location / Room *</label>
              <input type="text" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. Room 305" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Found By (Staff Name)</label>
              <input type="text" required value={formData.foundBy} onChange={e => setFormData({...formData, foundBy: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. Sunita" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Guest Contacted?</label>
              <select value={formData.guestContacted} onChange={e => setFormData({...formData, guestContacted: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082] bg-white">
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
            <div className="lg:col-span-3 flex justify-end pt-2">
              <button type="submit" disabled={isSubmitting} className="flex items-center px-6 py-2 bg-emerald-600 text-white rounded text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />} Secure Item in Vault
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Filters & Search */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex gap-2 w-full md:w-auto">
            {['All', 'In Storage', 'Returned', 'Discarded'].map(f => (
              <button 
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  statusFilter === f ? 'bg-[#000082] text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by description or room..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] outline-none"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : filteredItems.length === 0 ? (
          <div className="p-24 text-center">
            <PackageSearch className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm mt-1">No items found matching your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Date / ID</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Item & Location</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Found By</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Guest Alerted</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{item.dateFound}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">{item.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-[#000082]">{item.description}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.location}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{item.foundBy}</td>
                    <td className="px-6 py-4">
                      {item.guestContacted === 'Yes' ? (
                        <span className="text-emerald-600 font-bold text-xs">Yes</span>
                      ) : (
                        <span className="text-slate-400 font-medium text-xs">Pending</span>
                      )}
                    </td>
                    <td className="px-6 py-4 flex justify-end">
                      {getStatusBadge(item.status)}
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
