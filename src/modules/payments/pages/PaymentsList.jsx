import { useState, useEffect } from 'react';
import { Loader2, Search, Plus, CreditCard, Smartphone, Banknote, Building, CheckCircle2, Clock } from 'lucide-react';
import { financialService } from '../../../services/financialService';

export default function PaymentsList() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        const data = await financialService.getPayments();
        setPayments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const getMethodDisplay = (method) => {
    switch(method) {
      case 'Credit Card': return <span className="flex items-center text-slate-700"><CreditCard className="w-4 h-4 mr-2 text-indigo-500" /> {method}</span>;
      case 'UPI': return <span className="flex items-center text-slate-700"><Smartphone className="w-4 h-4 mr-2 text-emerald-500" /> {method}</span>;
      case 'Cash': return <span className="flex items-center text-slate-700"><Banknote className="w-4 h-4 mr-2 text-amber-500" /> {method}</span>;
      case 'Bank Transfer': return <span className="flex items-center text-slate-700"><Building className="w-4 h-4 mr-2 text-sky-500" /> {method}</span>;
      default: return method;
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Completed') return <span className="flex items-center text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> {status}</span>;
    return <span className="flex items-center text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-200"><Clock className="w-3.5 h-3.5 mr-1" /> {status}</span>;
  };

  const filteredPayments = payments.filter(p => 
    p.guest.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Quick Math for Dashboard
  const todaysRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Payment Ledger</h1>
          <p className="text-sm text-slate-500 mt-1">Track daily receipts, advance deposits, and settled accounts.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-5 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel Registration' : <><Plus className="w-4 h-4 mr-2" /> Record Manual Payment</>}
        </button>
      </div>

      {/* MANUAL PAYMENT FORM */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Record Payment</h2>
          <form className="grid grid-cols-1 md:grid-cols-4 gap-4" onSubmit={(e) => { e.preventDefault(); alert('Payment Recorded!'); setShowAddForm(false); }}>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Guest / Entity</label>
              <input type="text" required className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. John Doe" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reference / Invoice #</label>
              <input type="text" required className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="e.g. INV-001" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
              <input type="number" required className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
              <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082] bg-white">
                <option>Cash</option><option>UPI</option><option>Credit Card</option><option>Bank Transfer</option>
              </select>
            </div>
            <div className="md:col-span-4 flex justify-end pt-2">
              <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm">
                Confirm & Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* KPI & SEARCH BAR ROW */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200 flex-1 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Total Captured (Shown)</p>
            <h3 className="text-2xl font-black text-slate-900">{formatINR(todaysRevenue)}</h3>
          </div>
          <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
            <Banknote className="w-6 h-6 text-green-600" />
          </div>
        </div>

        <div className="flex-1 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200 flex items-center">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by guest, reference, or transaction ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none transition-colors bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-24 text-center">
            <p className="text-slate-500 text-sm mt-1">No payment records match your search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Transaction ID / Date</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Guest / Entity</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Reference</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Method</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Amount</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredPayments.map(pay => (
                  <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{pay.id}</div>
                      <div className="text-xs text-slate-500">{pay.date}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{pay.guest}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{pay.reference}</td>
                    <td className="px-6 py-4">{getMethodDisplay(pay.method)}</td>
                    <td className="px-6 py-4 font-black text-slate-900 text-base text-right">{formatINR(pay.amount)}</td>
                    <td className="px-6 py-4 text-right flex justify-end">{getStatusBadge(pay.status)}</td>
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
