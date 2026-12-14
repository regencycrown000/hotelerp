import { useState, useEffect } from 'react';
import { Search, Receipt } from 'lucide-react';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Fetch the POS orders ledger from our global storage
    const savedOrders = JSON.parse(localStorage.getItem('global_pos_orders') || '[]');
    setOrders(savedOrders);
  }, []);

  // Filter orders by ID or Room
  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    order.guestOrRoom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Order History</h1>
          <p className="text-sm text-slate-500 mt-1">Log of all settled and processed terminal transactions.</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by Order ID or Room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-[#000082] outline-none shadow-sm"
          />
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Order ID / Date</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Room/Guest</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Items</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Method</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{order.id}</div>
                      <div className="text-[11px] text-slate-500 font-medium mt-0.5">{order.date}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      {order.guestOrRoom}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs leading-relaxed max-w-xs">
                      {order.items}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border tracking-wide uppercase ${
                        order.method === 'Room Charge' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {order.method}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900">
                      ₹{Number(order.total).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <Receipt className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <h3 className="text-slate-500 font-medium">No order history found.</h3>
                    <p className="text-slate-400 text-xs mt-1">Process a transaction in the Service Terminal to see it here.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
