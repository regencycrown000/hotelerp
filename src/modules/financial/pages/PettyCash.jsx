import { useState, useEffect } from 'react';
import { Loader2, Wallet, ArrowDownRight, ArrowUpRight, Save } from 'lucide-react';
import { financialService } from '../../../services/financialService';

export default function PettyCash() {
  const [data, setData] = useState({ balance: 0, totalSpentMonth: 0, ledger: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({ description: '', amount: '', type: 'Out' });

  useEffect(() => {
    financialService.getPettyCash().then(setData).finally(() => setIsLoading(false));
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await financialService.addPettyCashEntry(formData);
      alert('Ledger updated!');
      window.location.reload(); // Refresh to sync balance
    } catch (err) {
      alert('Error updating ledger');
    }
  };

  if (isLoading) return <div className="flex justify-center p-24 text-slate-400"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Petty Cash Management</h1>
        <p className="text-sm text-slate-500 mt-1">Track small operational expenses and cash drawer replenishments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-6 rounded-xl shadow-sm text-white flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Available Drawer Cash</p>
            <h3 className="text-3xl font-black">{formatINR(data.balance)}</h3>
          </div>
          <Wallet className="w-10 h-10 text-indigo-400 opacity-50" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Spent This Month</p>
            <h3 className="text-3xl font-black text-slate-900">{formatINR(data.totalSpentMonth)}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ADD ENTRY FORM */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase">Log Transaction</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Type</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border rounded px-3 py-2 text-sm bg-white">
                <option value="Out">Expense (Cash Out)</option>
                <option value="In">Replenish (Cash In)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
              <input type="number" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" placeholder="e.g. 500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <input type="text" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" placeholder="What was this for?" />
            </div>
            <button type="submit" className="w-full flex items-center justify-center px-4 py-2.5 bg-[#000082] text-white rounded font-bold hover:bg-blue-900 transition-colors">
              <Save className="w-4 h-4 mr-2" /> Save Entry
            </button>
          </form>
        </div>

        {/* LEDGER TABLE */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 font-bold text-slate-500 text-xs uppercase">Date / ID</th>
                <th className="px-5 py-3 font-bold text-slate-500 text-xs uppercase">Description</th>
                <th className="px-5 py-3 font-bold text-slate-500 text-xs uppercase text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.ledger.map(entry => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="font-bold text-slate-900">{entry.date}</div>
                    <div className="text-xs text-slate-500">{entry.id}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-700">{entry.description}</td>
                  <td className="px-5 py-3 text-right">
                    {entry.type === 'In' ? (
                      <span className="flex items-center justify-end text-emerald-600 font-bold"><ArrowUpRight className="w-3 h-3 mr-1" /> {formatINR(entry.amount)}</span>
                    ) : (
                      <span className="flex items-center justify-end text-rose-600 font-bold"><ArrowDownRight className="w-3 h-3 mr-1" /> {formatINR(entry.amount)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
