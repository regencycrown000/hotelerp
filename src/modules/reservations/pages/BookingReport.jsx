import { useState, useEffect } from 'react';
import { Loader2, Calendar, DollarSign, TrendingUp, Download, FileText, Search } from 'lucide-react';
import { reservationService } from '../../../services/reservationService';

export default function BookingReport() {
  const [allReservations, setAllReservations] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Default to the current month
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toLocaleDateString('en-CA');
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toLocaleDateString('en-CA');
  
  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setIsLoading(true);
        const data = await reservationService.getAllReservations();
        setAllReservations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookings();
  }, []);

  // Filter data whenever dates change
  useEffect(() => {
    const filtered = allReservations.filter(res => {
      return res.checkIn >= startDate && res.checkIn <= endDate;
    });
    setFilteredData(filtered);
  }, [startDate, endDate, allReservations]);

  // KPI Calculations
  const totalBookings = filteredData.length;
  const totalRevenue = filteredData.reduce((sum, res) => sum + (parseFloat(res.amount) || 0), 0);
  const averageBookingValue = totalBookings > 0 ? (totalRevenue / totalBookings) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Booking Report</h1>
          <p className="text-sm text-slate-500 mt-1">Analyze reservation volumes and revenue over time.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
          <Download className="w-4 h-4 mr-2 text-slate-500" /> Export CSV
        </button>
      </div>

      {/* Date Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">From Date</label>
          <input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">To Date</label>
          <input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-brand-500"
          />
        </div>
        <div className="text-sm text-slate-500 pb-2 ml-auto">
          Showing data for <span className="font-bold text-slate-700">{filteredData.length}</span> bookings
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-card border border-slate-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mr-4">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Bookings</p>
            <h3 className="text-2xl font-bold text-slate-900">{isLoading ? '-' : totalBookings}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-card border border-slate-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mr-4">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Gross Revenue</p>
            <h3 className="text-2xl font-bold text-slate-900">{isLoading ? '-' : `₹${totalRevenue.toLocaleString()}`}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-card border border-slate-200 flex items-center">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mr-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Avg. Booking Value</p>
            <h3 className="text-2xl font-bold text-slate-900">{isLoading ? '-' : `₹${averageBookingValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}</h3>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center text-brand-600"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : filteredData.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No bookings found for this date range.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Room Category</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Revenue</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {filteredData.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{res.checkIn}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-900">{res.guestName}</div>
                      <div className="text-xs text-slate-500">{res.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{res.roomType}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        res.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' : 
                        res.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {res.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-slate-900">
                      ₹{parseFloat(res.amount).toLocaleString()}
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
