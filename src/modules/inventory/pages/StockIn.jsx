import { useState, useEffect } from 'react';
import { Loader2, ArrowDownToLine, Save, Search, PackageCheck } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';

export default function StockIn() {
  const [data, setData] = useState({ products: [], suppliers: [], history: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    productId: '', supplierId: '', qty: '', totalCost: '', remarks: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await inventoryService.getStockInFormData();
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await inventoryService.receiveStock(formData);
      alert('Stock successfully received and added to inventory!');
      
      // Optimistic history update
      const selectedProduct = data.products.find(p => p.id.toString() === formData.productId);
      const selectedSupplier = data.suppliers.find(s => s.id.toString() === formData.supplierId);
      
      const newRecord = {
        id: `RCV-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString().split('T')[0],
        product: selectedProduct?.name || 'Unknown',
        supplier: selectedSupplier?.name || 'Unknown',
        qty: parseInt(formData.qty),
        totalCost: parseFloat(formData.totalCost)
      };

      setData(prev => ({ ...prev, history: [newRecord, ...prev.history] }));
      setFormData({ productId: '', supplierId: '', qty: '', totalCost: '', remarks: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredHistory = data.history.filter(h => 
    h.product.toLowerCase().includes(searchQuery.toLowerCase()) || 
    h.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stock In (Receive)</h1>
        <p className="text-sm text-slate-500 mt-1">Log incoming deliveries and update active inventory levels.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECEIVE FORM */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center">
              <ArrowDownToLine className="w-5 h-5 text-brand-600 mr-2" />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Receive Delivery</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Product *</label>
                <select required value={formData.productId} onChange={e => setFormData({...formData, productId: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 bg-white">
                  <option value="" disabled>Choose item...</option>
                  {data.products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Supplier *</label>
                <select required value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500 bg-white">
                  <option value="" disabled>Choose vendor...</option>
                  {data.suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity Received *</label>
                  <input type="number" min="1" required value={formData.qty} onChange={e => setFormData({...formData, qty: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="e.g. 50" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Cost (₹) *</label>
                  <input type="number" min="0" step="0.01" required value={formData.totalCost} onChange={e => setFormData({...formData, totalCost: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="0.00" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Remarks / Invoice No.</label>
                <input type="text" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-brand-500" placeholder="Optional notes..." />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={isSubmitting || isLoading} className="w-full flex items-center justify-center px-6 py-2.5 bg-brand-600 text-white rounded text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Process Receipt
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RECEIVING HISTORY */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Recent Stock Ins</h2>
              <div className="relative max-w-xs w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search receipt ID or product..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded text-xs focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-brand-600 animate-spin" /></div>
            ) : filteredHistory.length === 0 ? (
              <div className="p-16 text-center">
                <PackageCheck className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 text-sm">No receiving history found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-white border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Receipt ID / Date</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Product</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Supplier</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Qty</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredHistory.map(record => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{record.id}</div>
                          <div className="text-xs text-slate-500">{record.date}</div>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">{record.product}</td>
                        <td className="px-4 py-3 text-slate-600">{record.supplier}</td>
                        <td className="px-4 py-3 font-bold text-emerald-600">+{record.qty}</td>
                        <td className="px-4 py-3 text-right font-medium text-slate-900">{formatINR(record.totalCost)}</td>
                      </tr>
                    ))}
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
