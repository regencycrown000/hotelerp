import { useState, useEffect } from 'react';
import { Loader2, Plus, Box, Search, Save } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    sku: '', name: '', category: 'Beverage', unit: 'Bottles', minLevel: '', price: ''
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const data = await inventoryService.getProducts();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await inventoryService.addProduct(formData);
      alert('Product successfully added to catalog!');
      setProducts(prev => [{ ...formData, id: Date.now() }, ...prev]); // Optimistic update
      setFormData({ sku: '', name: '', category: 'Beverage', unit: 'Bottles', minLevel: '', price: '' });
      setShowAddForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Master Products Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">Define SKUs, minimum stock limits, and purchasing units.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-4 py-2 bg-[#1e293b] text-white rounded-md text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> Add New Product</>}
        </button>
      </div>

      {/* ADD PRODUCT FORM */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Item Name *</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. Craft Beer" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">SKU *</label>
              <input type="text" required value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="SKU-101" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 bg-white">
                <option>Beverage</option><option>Food</option><option>Mini-Bar</option><option>Linens</option><option>Toiletries</option><option>Cleaning Supplies</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unit</label>
              <select value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 bg-white">
                <option>Bottles</option><option>Packs</option><option>Sets</option><option>Bars</option><option>Liters</option><option>Kgs</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Min Level *</label>
              <input type="number" required value={formData.minLevel} onChange={e => setFormData({...formData, minLevel: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. 50" />
            </div>
            <div className="lg:col-span-6 flex justify-end pt-2">
              <button type="submit" disabled={isSubmitting} className="flex items-center px-6 py-2 bg-brand-600 text-white rounded text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCTS TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search catalog by SKU or Item Name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-brand-500 outline-none"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-brand-600 animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">SKU / Item Name</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Unit</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Min Alert Level</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Base Value (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Box className="w-4 h-4 text-slate-400 mr-3" />
                        <div>
                          <div className="font-bold text-slate-900">{product.name}</div>
                          <div className="text-xs text-slate-500">{product.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">{product.category}</td>
                    <td className="px-6 py-4 text-slate-600">{product.unit}</td>
                    <td className="px-6 py-4 text-slate-600 font-bold">{product.minLevel}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{product.price ? `₹${product.price}` : '--'}</td>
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
