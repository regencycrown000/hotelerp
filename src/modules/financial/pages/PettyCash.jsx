import { useState } from 'react';
import { Wallet, ArrowDownRight, ArrowUpRight, Save } from 'lucide-react';
import { newId, useActiveProperty, usePms } from '../../../store/pmsStore';

export default function PettyCash() {
  const { property } = useActiveProperty();
  const [ledger, setLedger] = usePms('pettyCash');
  const [formData, setFormData] = useState({ description: '', amount: '', type: 'Out' });

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);

  const balance = ledger.reduce((sum, e) => sum + (e.type === 'In' ? Number(e.amount || 0) : -Number(e.amount || 0)), 0);
  const monthPrefix = new Date().toISOString().slice(0, 7);
  const totalSpentMonth = ledger
    .filter((e) => e.type === 'Out' && (e.date || '').startsWith(monthPrefix))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const entry = {
      id: newId('PC'),
      date: new Date().toISOString().split('T')[0],
      description: formData.description,
      amount: Number(formData.amount || 0),
      type: formData.type,
    };
    setLedger((prev) => [entry, ...prev]);
    setFormData({ description: '', amount: '', type: 'Out' });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{property?.name} – Petty Cash</h1>
        <p className="text-sm text-slate-500 mt-1">Track small operational expenses and cash drawer replenishments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-6 rounded-xl shadow-sm text-white flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Available Drawer Cash</p>
            <h3 className="text-3xl font-black">{formatINR(balance)}</h3>
          </div>
          <Wallet className="w-10 h-10 text-indigo-400 opacity-50" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Spent This Month</p>
            <h3 className="text-3xl font-black text-slate-900">{formatINR(totalSpentMonth)}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase">Log Transaction</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Type</label>
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full border rounded px-3 py-2 text-sm bg-white">
                <option value="Out">Expense (Cash Out)</option>
                <option value="In">Replenishment (Cash In)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
              <input type="number" required min="1" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <input type="text" required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" placeholder="e.g. Housekeeping supplies" />
            </div>
            <button type="submit" className="w-full flex items-center justify-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900">
              <Save className="w-4 h-4 mr-2" /> Save Entry
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-600 uppercase">Cash Ledger</div>
          {ledger.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No petty cash transactions yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {ledger.map((e) => (
                <div key={e.id} className="p-4 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    {e.type === 'In' ? <ArrowDownRight className="w-4 h-4 text-emerald-600" /> : <ArrowUpRight className="w-4 h-4 text-rose-600" />}
                    <div>
                      <div className="font-bold text-slate-900">{e.description}</div>
                      <div className="text-xs text-slate-400">{e.date}</div>
                    </div>
                  </div>
                  <div className={`font-bold ${e.type === 'In' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {e.type === 'In' ? '+' : '-'}{formatINR(e.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
