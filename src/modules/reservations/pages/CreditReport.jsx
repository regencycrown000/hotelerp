import { useState, useEffect } from 'react';
import { Loader2, CreditCard, AlertCircle, Search, Download } from 'lucide-react';
import { reservationService } from '../../../services/reservationService';

export default function CreditReport() {
  const [creditBookings, setCreditBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCreditData = async () => {
      try {
        setIsLoading(true);
        const allData = await reservationService.getAllReservations();
        
        // Filter ONLY reservations that have an outstanding balance
        const unpaid = allData.filter(res => parseFloat(res.balance) > 0);
        setCreditBookings(unpaid);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCreditData();
  }, []);

  // Filter by search term
  const filteredData = creditBookings.filter(res => 
    res.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // KPI Calculations
  const totalOutstanding = filteredData.reduce((sum, res) => sum + parseFloat(res.balance), 0);
  const totalCreditBookings = filteredData.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Credit Report</h1>
          <p className="text-sm text-slate-500 mt-1">Track outstanding balances and pending payments.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
          <Download className="w-4 h-4 mr-2 text-slate-500" /> Export List
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-card border border-red-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mr-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Outstanding Balance</p>
            <h3 className="text-2xl font-bold text-red-600">{isLoading ? '-' : `₹${totalOutstanding.toLocaleString()}`}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-card border border-slate-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mr-4">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Unpaid / Partial Bookings</p>
            <h3 className="text-2xl font-bold text-slate-900">{isLoading ? '-' : totalCreditBookings}</h3>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative max-w-sm w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md bg-white text-sm focus:ring-brand-500"
              placeholder="Search by guest name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center text-brand-600"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : filteredData.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">All Accounts Settled!</h3>
            <p className="text-slate-500 text-sm mt-1">There are currently no outstanding balances in the system.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Guest & ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Amount</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-red-600 uppercase tracking-wider">Balance Due</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {filteredData.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-900">{res.guestName}</div>
                      <div className="text-xs text-slate-500">{res.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">{res.checkIn}</div>
                      <div className="text-xs text-slate-500">to {res.checkOut}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        res.status === 'Checked-In' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {res.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-slate-600">
                      ₹{parseFloat(res.amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-red-600">
                      ₹{parseFloat(res.balance).toLocaleString()}
                    </td>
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
