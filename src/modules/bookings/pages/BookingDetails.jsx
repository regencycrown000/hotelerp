import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Plus, Receipt, Download } from 'lucide-react';
import { bookingsMockData } from '../../../mock/bookingsData';

export default function BookingDetails() {
  const { id } = useParams();
  const booking = bookingsMockData.bookings.find(b => b.id === id) || bookingsMockData.bookings[0];
  const { folioCharges, folioPayments } = bookingsMockData;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/bookings" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Bookings
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Folio: {booking.id}</h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800">
              {booking.status}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">{booking.guestName} • Room {booking.room} • {booking.checkIn} to {booking.checkOut}</p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Download className="w-4 h-4 mr-2 text-slate-400" /> Print Folio
          </button>
          <button className="flex items-center px-4 py-2 bg-brand-600 rounded-md text-sm font-medium text-white hover:bg-brand-700">
            <CreditCard className="w-4 h-4 mr-2" /> Record Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Charges & Payments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Charges Table */}
          <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-semibold text-slate-900 flex items-center">
                <Receipt className="w-5 h-5 text-brand-600 mr-2" /> Posted Charges
              </h3>
              <button className="text-sm text-brand-600 font-medium hover:text-brand-700 flex items-center">
                <Plus className="w-4 h-4 mr-1" /> Add Charge
              </button>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-white">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {folioCharges.map((charge) => (
                  <tr key={charge.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-sm text-slate-500">{charge.date}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-900">{charge.description}</td>
                    <td className="px-6 py-3 text-sm text-slate-500">{charge.category}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-900 text-right">${charge.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Payments Table */}
          <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-semibold text-slate-900 flex items-center">
                <CreditCard className="w-5 h-5 text-green-600 mr-2" /> Payments Received
              </h3>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-white">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Method</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {folioPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-sm text-slate-500">{payment.date}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-900">{payment.method}</td>
                    <td className="px-6 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm font-bold text-green-600 text-right">-${payment.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Financial Summary */}
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 sticky top-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-200 pb-3">Account Balance</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total Charges</span>
                <span className="font-medium text-slate-900">${booking.totalCharges.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total Payments</span>
                <span className="font-medium text-green-600">-${(booking.totalCharges - booking.balanceDue).toFixed(2)}</span>
              </div>
            </div>
            
            <div className={`flex justify-between items-center pt-4 border-t ${booking.balanceDue > 0 ? 'border-red-200' : 'border-slate-200'}`}>
              <span className="text-base font-bold text-slate-900">Balance Due</span>
              <span className={`text-2xl font-bold ${booking.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                ${booking.balanceDue.toFixed(2)}
              </span>
            </div>

            {booking.balanceDue > 0 && (
              <button className="mt-6 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors">
                Settle Balance
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
