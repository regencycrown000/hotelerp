import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, CreditCard, Receipt, CheckCircle } from 'lucide-react';
import { checkOutMockData } from '../../../mock/checkOutData';

export default function CheckOutFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const departure = checkOutMockData.todaysDepartures.find(d => d.id === id) || checkOutMockData.todaysDepartures[0];
  const { invoiceDetails } = checkOutMockData;

  const handleCompleteCheckOut = () => {
    // In a real app, this would trigger API calls to close the folio and update room status to 'Dirty'
    navigate('/check-out');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <Link to="/check-out" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Departures
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Check-Out: {departure.guestName}</h1>
          <p className="text-sm text-slate-500 mt-1">Room {departure.room} • {departure.roomType}</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Printer className="w-4 h-4 mr-2 text-slate-400" /> Print Draft Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Invoice Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center">
                <Receipt className="w-5 h-5 text-brand-600 mr-2" /> Final Folio Breakdown
              </h3>
              <span className="text-sm text-slate-500">Invoice: {invoiceDetails.folioNumber}</span>
            </div>
            
            <div className="p-5">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 text-left text-xs font-medium text-slate-500 uppercase">Item Description</th>
                    <th className="pb-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoiceDetails.charges.map((charge) => (
                    <tr key={charge.id}>
                      <td className="py-3 text-sm text-slate-900">{charge.desc}</td>
                      <td className="py-3 text-sm font-medium text-slate-900 text-right">${charge.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-4 text-right text-sm font-bold text-slate-900">Total Charges:</td>
                    <td className="py-4 text-right text-sm font-bold text-slate-900">${departure.totalCharges.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <h4 className="text-sm font-bold text-slate-900 mb-3">Payments Applied</h4>
                {invoiceDetails.payments.map((payment) => (
                  <div key={payment.id} className="flex justify-between text-sm mb-2 text-green-700">
                    <span>{payment.date} - {payment.method}</span>
                    <span>-${payment.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Settlement & Actions */}
        <div className="space-y-6">
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 shadow-sm sticky top-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6 border-b border-slate-200 pb-3">Settlement</h3>
            
            <div className={`flex justify-between items-center mb-6 p-4 rounded-md border ${departure.balanceDue > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
              <span className="text-sm font-bold text-slate-900">Balance Due</span>
              <span className={`text-2xl font-bold ${departure.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                ${departure.balanceDue.toFixed(2)}
              </span>
            </div>

            {departure.balanceDue > 0 ? (
              <div className="space-y-4 mb-6">
                <button className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700">
                  <CreditCard className="w-4 h-4 mr-2" /> Pay with Card on File
                </button>
                <button className="w-full flex justify-center items-center py-2.5 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50">
                  Other Payment Method
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center p-4 bg-green-100 rounded-md text-green-800 mb-6 font-medium text-sm">
                <CheckCircle className="w-5 h-5 mr-2" /> Balance is fully settled.
              </div>
            )}

            <button 
              onClick={handleCompleteCheckOut}
              disabled={departure.balanceDue > 0}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              Complete Check-Out
            </button>
            <p className="text-xs text-center text-slate-500 mt-3">This will mark the room as Dirty for Housekeeping.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
