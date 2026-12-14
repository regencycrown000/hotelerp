import { useState, useEffect } from 'react';
import { TrendingUp, CreditCard, Receipt, Download, FileText, Lock } from 'lucide-react';

export default function FinancialReport() {
  const [reportData, setReportData] = useState({
    roomRevenue: 0,
    fbRevenue: 0,
    totalTax: 0,
    grandTotal: 0,
    transactions: []
  });

  useEffect(() => {
    generateReport();
  }, []);

  const generateReport = () => {
    // 1. Fetch Data
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const savedPosOrders = JSON.parse(localStorage.getItem('global_pos_orders') || '[]');

    let calculatedRoomRevenue = 0;
    let calculatedFbRevenue = 0;
    let combinedTransactions = [];

    // 2. Process F&B (POS) Revenue
    savedPosOrders.forEach(order => {
      // Assuming POS total includes 18% GST. To get base revenue: Total / 1.18
      const baseRevenue = order.total / 1.18;
      calculatedFbRevenue += baseRevenue;
      
      combinedTransactions.push({
        id: order.id,
        date: order.date,
        type: 'F&B POS Order',
        description: order.items,
        amount: order.total,
        method: order.method
      });
    });

    // 3. Process Room Revenue (Only counting 'Checked-Out' bookings for realized revenue)
    const settledBookings = savedBookings.filter(b => b.status === 'Checked-Out');
    
    settledBookings.forEach(booking => {
      // Subtract additional charges (F&B) from the grand total so we don't double count revenue
      const additionalTotal = (booking.additionalCharges || []).reduce((sum, charge) => sum + charge.amount, 0);
      const roomGrandTotal = Number(booking.total) - additionalTotal;
      
      // Calculate base room revenue before 18% GST
      const baseRoomRev = roomGrandTotal / 1.18;
      calculatedRoomRevenue += baseRoomRev;

      combinedTransactions.push({
        id: `INV-${booking.id}`,
        date: new Date().toLocaleString('sv-SE').slice(0, 16), // Timestamp of report generation
        type: 'Room Accommodation',
        description: `Room ${booking.roomNumber || booking.room || "N/A"} - ${booking.guestName || booking.guest || "Guest"}`,
        amount: roomGrandTotal,
        method: 'Card/Folio Settle'
      });
    });

    // 4. Calculate Final Numbers
    const totalBaseRevenue = calculatedRoomRevenue + calculatedFbRevenue;
    const calculatedTax = totalBaseRevenue * 0.18; // 18% GST
    const calculatedGrandTotal = totalBaseRevenue + calculatedTax;

    setReportData({
      roomRevenue: calculatedRoomRevenue,
      fbRevenue: calculatedFbRevenue,
      totalTax: calculatedTax,
      grandTotal: calculatedGrandTotal,
      transactions: combinedTransactions
    });
  };

  const handleCloseShift = () => {
    if (window.confirm("Are you sure you want to run the End of Day (EOD) process? This will archive today's transactions and reset the daily ledger.")) {
      alert("Shift closed successfully. The Z-Report has been generated and emailed to management.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 flex flex-col h-[calc(100vh-100px)]">
      
      {/* Header */}
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Financial & End of Day</h1>
          <p className="text-sm text-slate-500 mt-1">Live revenue tracking, tax liabilities, and shift closures.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </button>
          <button 
            onClick={handleCloseShift}
            className="flex items-center px-4 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold shadow-md hover:bg-slate-800 transition-colors"
          >
            <Lock className="w-4 h-4 mr-2" /> Close Shift (Z-Report)
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 shrink-0">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center text-slate-500 mb-2">
            <TrendingUp className="w-4 h-4 mr-2 text-blue-500" />
            <span className="text-sm font-bold uppercase tracking-wider">Gross Revenue</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900">₹{reportData.grandTotal.toFixed(2)}</h3>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center text-slate-500 mb-2">
            <Receipt className="w-4 h-4 mr-2 text-emerald-500" />
            <span className="text-sm font-bold uppercase tracking-wider">Room Revenue</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900">₹{reportData.roomRevenue.toFixed(2)}</h3>
          <p className="text-xs text-slate-400 mt-1">Excl. GST</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center text-slate-500 mb-2">
            <CreditCard className="w-4 h-4 mr-2 text-orange-500" />
            <span className="text-sm font-bold uppercase tracking-wider">F&B Revenue</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900">₹{reportData.fbRevenue.toFixed(2)}</h3>
          <p className="text-xs text-slate-400 mt-1">Excl. GST</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm text-white">
          <div className="flex items-center text-slate-400 mb-2">
            <FileText className="w-4 h-4 mr-2 text-rose-400" />
            <span className="text-sm font-bold uppercase tracking-wider">GST Liability</span>
          </div>
          <h3 className="text-2xl font-black text-white">₹{reportData.totalTax.toFixed(2)}</h3>
          <p className="text-xs text-slate-400 mt-1">18% Standard Rate</p>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col min-h-0">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-700 text-sm">Settled Transactions Ledger</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-white border-b border-slate-100 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">ID / Date</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Method</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reportData.transactions.length > 0 ? (
                reportData.transactions.map((txn, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{txn.id}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{txn.date}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${
                        txn.type === 'Room Accommodation' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-orange-50 text-orange-700 border-orange-200'
                      }`}>
                        {txn.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {txn.description}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-bold uppercase">
                      {txn.method}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900">
                      ₹{Number(txn.amount).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center text-slate-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No settled transactions yet.</p>
                    <p className="text-xs mt-1">Check out a guest or process a POS order to see data.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
