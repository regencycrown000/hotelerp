import { useState, useEffect } from 'react';
import { Loader2, Send, Clock, CheckCircle, XCircle } from 'lucide-react';
import { financialService } from '../../../services/financialService';

export default function RequestMoney() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({ department: 'Housekeeping', amount: '', reason: '' });

  useEffect(() => {
    financialService.getMoneyRequests().then(setRequests).finally(() => setIsLoading(false));
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const getStatusBadge = (status) => {
    if (status === 'Approved') return <span className="flex items-center text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200"><CheckCircle className="w-3 h-3 mr-1" /> Approved</span>;
    if (status === 'Rejected') return <span className="flex items-center text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-xs font-bold border border-rose-200"><XCircle className="w-3 h-3 mr-1" /> Rejected</span>;
    return <span className="flex items-center text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-xs font-bold border border-amber-200"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await financialService.submitMoneyRequest(formData);
      alert('Request submitted to management!');
      window.location.reload();
    } catch (err) {
      alert('Error submitting request');
    }
  };

  if (isLoading) return <div className="flex justify-center p-24 text-slate-400"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Request Operating Funds</h1>
        <p className="text-sm text-slate-500 mt-1">Submit internal requests for larger operational purchases requiring approval.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* REQUEST FORM */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase">New Fund Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
              <select value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full border rounded px-3 py-2 text-sm bg-white">
                <option>Housekeeping</option><option>Maintenance</option><option>F&B</option><option>Front Desk</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Requested Amount (₹)</label>
              <input type="number" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Reason</label>
              <textarea required rows={3} value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" placeholder="Explain why these funds are needed..." />
            </div>
            <button type="submit" className="w-full flex items-center justify-center px-4 py-2.5 bg-slate-900 text-white rounded font-bold hover:bg-slate-800 transition-colors">
              <Send className="w-4 h-4 mr-2" /> Submit to Management
            </button>
          </form>
        </div>

        {/* REQUESTS LIST */}
        <div className="lg:col-span-2 space-y-4">
          {requests.map(req => (
            <div key={req.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-bold text-slate-900">{req.id}</h3>
                  <span className="text-xs text-slate-500">{req.date} • {req.department}</span>
                </div>
                <p className="text-sm text-slate-700">{req.reason}</p>
              </div>
              <div className="text-right">
                <div className="font-black text-lg text-slate-900 mb-2">{formatINR(req.amount)}</div>
                {getStatusBadge(req.status)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
