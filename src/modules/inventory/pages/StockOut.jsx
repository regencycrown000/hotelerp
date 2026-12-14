import { useState, useEffect } from 'react';
import { Loader2, ArrowUpFromLine, Save, Search, PackageMinus, AlertCircle } from 'lucide-react';
import { inventoryService } from '../../../services/inventoryService';

export default function StockOut() {
  const [data, setData] = useState({ products: [], departments: [], history: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    productId: '', department: '', qty: '', reason: 'Daily Issue', remarks: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await inventoryService.getStockOutFormData();
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const selectedProductData = data.products.find(p => p.id.toString() === formData.productId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent issuing more than what is in stock
    if (selectedProductData && parseInt(formData.qty) > selectedProductData.currentStock) {
      return alert(`Cannot issue ${formData.qty}. Only ${selectedProductData.currentStock} in stock.`);
    }

    setIsSubmitting(true);
    try {
      await inventoryService.issueStock(formData);
      alert('Stock successfully issued!');
      
      const newRecord = {
        id: `OUT-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString().split('T')[0],
        product: selectedProductData?.name || 'Unknown',
        department: formData.department,
        qty: parseInt(formData.qty),
        reason: formData.reason
      };

      setData(prev => {
        // Optimistically deduct stock from the dropdown array
        const updatedProducts = prev.products.map(p => 
          p.id.toString() === formData.productId ? { ...p, currentStock: p.currentStock - parseInt(formData.qty) } : p
        );
        return { ...prev, products: updatedProducts, history: [newRecord, ...prev.history] };
      });
      
      setFormData({ productId: '', department: '', qty: '', reason: 'Daily Issue', remarks: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredHistory = data.history.filter(h => 
    h.product.toLowerCase().includes(searchQuery.toLowerCase()) || 
    h.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stock Out (Issue)</h1>
        <p className="text-sm text-slate-500 mt-1">Deduct inventory by assigning it to departments or logging damages.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ISSUE FORM */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
            <div className="p-4 border-b border-slate-100 bg-orange-50 flex items-center">
              <ArrowUpFromLine className="w-5 h-5 text-orange-600 mr-2" />
              <h2 className="text-sm font-bold text-orange-900 uppercase tracking-wider">Issue Stock</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Product *</label>
                <select required value={formData.productId} onChange={e => setFormData({...formData, productId: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-orange-500 bg-white">
                  <option value="" disabled>Choose item...</option>
                  {data.products.map(p => (
                    <option key={p.id} value={p.id} disabled={p.currentStock === 0}>
                      {p.name} ({p.currentStock} {p.unit} left)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Destination / Department *</label>
                <select required value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-orange-500 bg-white">
                  <option value="" disabled>Choose department...</option>
                  {data.departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity *</label>
                  <input type="number" min="1" required value={formData.qty} onChange={e => setFormData({...formData, qty: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-orange-500" placeholder="e.g. 10" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Reason</label>
                  <select value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-orange-500 bg-white">
                    <option>Daily Issue</option>
                    <option>Damaged</option>
                    <option>Expired</option>
                    <option>Loss/Theft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
                <input type="text" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-orange-500" placeholder="Optional notes..." />
              </div>

              {/* Real-time stock warning */}
              {selectedProductData && parseInt(formData.qty) > selectedProductData.currentStock && (
                <div className="flex items-center text-xs font-bold text-red-600 bg-red-50 p-2 rounded">
                  <AlertCircle className="w-4 h-4 mr-1.5" /> Insufficient stock available.
                </div>
              )}

              <div className="pt-2">
                <button type="submit" disabled={isSubmitting || isLoading || (selectedProductData && parseInt(formData.qty) > selectedProductData.currentStock)} className="w-full flex items-center justify-center px-6 py-2.5 bg-orange-600 text-white rounded text-sm font-bold hover:bg-orange-700 transition-colors disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Deduct Inventory
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ISSUING HISTORY */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Recent Stock Out Log</h2>
              <div className="relative max-w-xs w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search by product or dept..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded text-xs focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>
            ) : filteredHistory.length === 0 ? (
              <div className="p-16 text-center">
                <PackageMinus className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 text-sm">No recent stock out records found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-white border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Record ID / Date</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Product</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Department</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase">Reason</th>
                      <th className="px-4 py-3 font-bold text-slate-500 text-xs uppercase text-right">Qty</th>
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
                        <td className="px-4 py-3 text-slate-600">{record.department}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                            record.reason === 'Daily Issue' ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {record.reason}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-orange-600">-{record.qty}</td>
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
