import { useState } from 'react';
import { AlertCircle, Search, Download } from 'lucide-react';
import { useActiveProperty, usePms } from '../../../store/pmsStore';
import { downloadCsv, stayOf, toCsv } from '../../reports/reportData';

export default function CreditReport() {
  const { property } = useActiveProperty();
  const [bookings] = usePms('bookings');
  const [searchTerm, setSearchTerm] = useState('');

  const creditBookings = bookings.filter((b) => {
    if (['Cancelled', 'No-Show'].includes(b.status)) return false;
    const balance = Number(b.balance ?? (b.paymentStatus === 'Paid' ? 0 : b.total || 0));
    return balance > 0;
  });

  const filteredData = creditBookings.filter((res) =>
    (res.guestName || res.guest || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (res.id || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalOutstanding = filteredData.reduce(
    (sum, res) => sum + Number(res.balance ?? (res.paymentStatus === 'Paid' ? 0 : res.total || 0)),
    0
  );

  const exportCsv = () => {
    const slug = (property?.code || 'hotel').toLowerCase();
    downloadCsv(`${slug}-credit-report.csv`, toCsv([
      { key: 'id', label: 'Booking ID' },
      { key: 'guestName', label: 'Guest', csv: (r) => r.guestName || r.guest },
      { key: 'checkIn', label: 'Check In', csv: (r) => stayOf(r).checkIn },
      { key: 'checkOut', label: 'Check Out', csv: (r) => stayOf(r).checkOut },
      { key: 'paymentType', label: 'Pay Type', csv: (r) => r.paymentType || 'Pay at Hotel' },
      { key: 'balance', label: 'Outstanding (INR)', csv: (r) => Number(r.balance ?? r.total ?? 0) },
    ], filteredData));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{property?.name} – Credit Report</h1>
          <p className="text-sm text-slate-500 mt-1">Track outstanding balances and pending payments.</p>
        </div>
        <button onClick={exportCsv} className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm">
          <Download className="w-4 h-4 mr-2 text-slate-500" /> Export List
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-card border border-red-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mr-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Outstanding Balance</p>
            <h3 className="text-2xl font-bold text-red-600">₹{totalOutstanding.toLocaleString('en-IN')}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-card border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Pending Folios</p>
            <h3 className="text-2xl font-bold text-slate-900">{filteredData.length}</h3>
          </div>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search guest or ID..." className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-x-auto">
        {filteredData.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">No outstanding balances found.</div>
        ) : (
          <table className="min-w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-6 py-3 font-bold">Booking ID</th>
                <th className="px-6 py-3 font-bold">Guest</th>
                <th className="px-6 py-3 font-bold">Stay</th>
                <th className="px-6 py-3 font-bold">Pay Type</th>
                <th className="px-6 py-3 font-bold text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((b) => {
                const { checkIn, checkOut } = stayOf(b);
                const bal = Number(b.balance ?? (b.paymentStatus === 'Paid' ? 0 : b.total || 0));
                return (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-mono font-bold text-[#000082]">{b.id}</td>
                    <td className="px-6 py-3 font-bold text-slate-900">{b.guestName || b.guest}</td>
                    <td className="px-6 py-3 text-slate-600">{checkIn} → {checkOut}</td>
                    <td className="px-6 py-3">{b.paymentType || 'Pay at Hotel'}</td>
                    <td className="px-6 py-3 text-right font-bold text-rose-600">₹{bal.toLocaleString('en-IN')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
