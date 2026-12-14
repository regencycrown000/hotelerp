import { useState } from 'react';
import { Moon, CheckCircle2, PlayCircle, History } from 'lucide-react';
import { isoDate, newId, useActiveProperty, usePms } from '../../../store/pmsStore';

export default function NightAuditDashboard() {
  const { property } = useActiveProperty();
  const [audits, setAudits] = usePms('nightAudits');
  const [bookings] = usePms('bookings');
  const [orders] = usePms('posOrders');
  const [businessDate, setBusinessDate] = useState(isoDate(new Date()));

  const todayBookings = bookings.filter((b) => (b.bookedOn || b.checkIn) === businessDate && !['Cancelled', 'No-Show'].includes(b.status));
  const todayOrders = orders.filter((o) => (o.date || o.timestamp || '').slice(0, 10) === businessDate);
  const roomRevenue = todayBookings.reduce((s, b) => s + Number(b.total || 0), 0);
  const posRevenue = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);

  const handleExecute = () => {
    if (!window.confirm(`Run Night Audit for ${property?.name} on ${businessDate}?`)) return;
    const entry = {
      id: newId('NA'),
      businessDate,
      roomRevenue,
      posRevenue,
      totalRevenue: roomRevenue + posRevenue,
      bookingsCount: todayBookings.length,
      closedAt: new Date().toISOString(),
    };
    setAudits((prev) => [entry, ...prev]);
    const next = new Date(`${businessDate}T00:00:00`);
    next.setDate(next.getDate() + 1);
    setBusinessDate(isoDate(next));
    alert(`Night Audit completed for ${businessDate}.`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-xl shadow-md">
        <div className="flex items-center">
          <Moon className="w-8 h-8 text-indigo-400 mr-4" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{property?.name} – Night Audit</h1>
            <p className="text-sm text-slate-400 mt-0.5">Business Date: {businessDate}</p>
          </div>
        </div>
        <button onClick={handleExecute} className="flex items-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold transition-colors">
          <PlayCircle className="w-4 h-4 mr-2" /> Close Business Day
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Room Revenue</div>
          <div className="text-2xl font-black text-slate-900 mt-1">₹{roomRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">POS / Dining Revenue</div>
          <div className="text-2xl font-black text-slate-900 mt-1">₹{posRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Day Revenue</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">₹{(roomRevenue + posRevenue).toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2 text-xs font-bold text-slate-600 uppercase">
          <History className="w-4 h-4" /> Completed Night Audits ({audits.length})
        </div>
        {audits.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No night audits closed yet for {property?.name}.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {audits.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <div className="font-bold text-slate-900">Business Date: {a.businessDate}</div>
                    <div className="text-xs text-slate-400">{a.bookingsCount} booking(s) · Closed {new Date(a.closedAt).toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div className="font-bold text-slate-900">₹{Number(a.totalRevenue || 0).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
