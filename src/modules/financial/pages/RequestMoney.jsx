import { useState } from 'react';
import { Send, Clock, CheckCircle, Link as LinkIcon, Copy } from 'lucide-react';
import { newId, useActiveProperty, usePms } from '../../../store/pmsStore';

export default function RequestMoney() {
  const { property } = useActiveProperty();
  const [requests, setRequests] = usePms('moneyRequests');
  const [formData, setFormData] = useState({ guestOrDept: '', amount: '', reason: '', kind: 'Guest Payment Link' });

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = newId('PAYREQ');
    const link = `${window.location.origin}/#/web-checkin?pay=${id}`;
    setRequests((prev) => [
      {
        id,
        ...formData,
        amount: Number(formData.amount || 0),
        link,
        status: 'Pending',
        createdAt: new Date().toISOString().split('T')[0],
      },
      ...prev,
    ]);
    setFormData({ guestOrDept: '', amount: '', reason: '', kind: 'Guest Payment Link' });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{property?.name} – Request Money</h1>
        <p className="text-sm text-slate-500 mt-1">Generate guest payment request links or submit internal fund requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase">New Payment / Fund Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Request Type</label>
              <select value={formData.kind} onChange={(e) => setFormData({ ...formData, kind: e.target.value })} className="w-full border rounded px-3 py-2 text-sm bg-white">
                <option>Guest Payment Link</option>
                <option>Internal Operating Funds</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Guest Name / Department *</label>
              <input required value={formData.guestOrDept} onChange={(e) => setFormData({ ...formData, guestOrDept: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" placeholder="e.g. Rahul Sharma or Housekeeping" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹) *</label>
              <input type="number" required min="1" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason / Reference</label>
              <textarea required rows={2} value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full flex items-center justify-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900">
              <Send className="w-4 h-4 mr-2" /> Create Request
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-600 uppercase">Payment Requests ({requests.length})</div>
          {requests.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No payment requests yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {requests.map((r) => (
                <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-bold text-slate-900">{r.guestOrDept} · {formatINR(r.amount)}</div>
                    <div className="text-xs text-slate-500">{r.kind} · {r.reason} · {r.createdAt}</div>
                    {r.link && (
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#000082]">
                        <LinkIcon className="w-3 h-3" />
                        <span className="truncate max-w-xs">{r.link}</span>
                        <button type="button" onClick={() => { navigator.clipboard?.writeText(r.link); alert('Link copied!'); }} className="inline-flex items-center gap-1 font-bold hover:underline">
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {r.status === 'Paid' ? (
                      <span className="flex items-center text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded text-xs font-bold"><CheckCircle className="w-3.5 h-3.5 mr-1" /> Paid</span>
                    ) : (
                      <>
                        <span className="flex items-center text-amber-700 bg-amber-50 px-2.5 py-1 rounded text-xs font-bold"><Clock className="w-3.5 h-3.5 mr-1" /> Pending</span>
                        <button onClick={() => setRequests((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'Paid' } : x)))} className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs font-bold">Mark Paid</button>
                      </>
                    )}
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
