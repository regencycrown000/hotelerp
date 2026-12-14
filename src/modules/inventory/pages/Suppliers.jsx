import { useState, useEffect } from 'react';
import { Loader2, Plus, Building2, Search, Save, Mail, Phone } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '', contactPerson: '', phone: '', email: '', category: '', status: 'Active'
  });

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        setIsLoading(true);
        const data = await inventoryService.getSuppliers();
        setSuppliers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await inventoryService.addSupplier(formData);
      alert('Supplier successfully registered!');
      setSuppliers(prev => [{ ...formData, id: Date.now() }, ...prev]); 
      setFormData({ name: '', contactPerson: '', phone: '', email: '', category: '', status: 'Active' });
      setShowAddForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Supplier Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage vendor contact details and procurement categories.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-4 py-2 bg-brand-600 text-white rounded-md text-sm font-bold hover:bg-brand-700 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> Add New Supplier</>}
        </button>
      </div>

      {/* ADD SUPPLIER FORM */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. Metro Wholesale" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person</label>
              <input type="text" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. Rajesh Kumar" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Provided Categories</label>
              <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. F&B, Cleaning Supplies" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
              <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="+91..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="orders@company.com" />
            </div>
            <div className="flex items-end justify-end pt-2">
              <button type="submit" disabled={isSubmitting} className="flex items-center px-6 py-2 bg-[#1e293b] text-white rounded text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50 w-full sm:w-auto">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Register Supplier
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUPPLIERS LIST */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search vendors by name or category..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-brand-500 outline-none"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-brand-600 animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-0 divide-y md:divide-y-0 md:divide-x border-t border-slate-100">
            {filteredSuppliers.map(supplier => (
              <div key={supplier.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center mr-3 border border-slate-200">
                      <Building2 className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{supplier.name}</h3>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${supplier.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        {supplier.status}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-medium">Category:</span>
                    <span className="text-right truncate ml-4">{supplier.category}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-medium">Contact:</span>
                    <span className="text-right truncate ml-4">{supplier.contactPerson}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-medium flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5" /> Phone:</span>
                    <span className="text-right text-brand-600">{supplier.phone}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="font-medium flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5" /> Email:</span>
                    <span className="text-right truncate ml-4">{supplier.email}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
