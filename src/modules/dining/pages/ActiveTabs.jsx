import { useState, useEffect } from 'react';
import { CheckCircle2, DoorClosed, Receipt } from 'lucide-react';

export default function ActiveTabs() {
  const [activeTabs, setActiveTabs] = useState([]);

  useEffect(() => {
    loadActiveTabs();
  }, []);

  const loadActiveTabs = () => {
    // 1. Fetch all bookings
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    
    // 2. Filter for guests who are Checked-In AND have outstanding additional charges
    const tabs = savedBookings.filter(b => 
      b.status === 'Checked-In' && 
      b.additionalCharges && 
      b.additionalCharges.length > 0
    );
    
    setActiveTabs(tabs);
  };

  const handleSettleTab = (bookingId, guestName) => {
    const isConfirmed = window.confirm(`Settle the outstanding F&B tab for ${guestName}? \n\nIn a live environment, this would process the payment terminal.`);
    
    if (isConfirmed) {
      const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
      
      const updatedBookings = savedBookings.map(b => {
        if (b.id === bookingId) {
          // Calculate the total of the charges we are settling
          const tabTotal = b.additionalCharges.reduce((sum, charge) => sum + charge.amount, 0);
          
          // Clear the pending charges and reduce the grand total so they aren't double-billed at check-out
          return { 
            ...b, 
            additionalCharges: [], 
            total: Number(b.total) - tabTotal 
          };
        }
        return b;
      });

      // Save to global storage and refresh UI
      localStorage.setItem('global_bookings', JSON.stringify(updatedBookings));
      loadActiveTabs();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Room Tabs</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor and settle outstanding F&B charges assigned to rooms.</p>
      </div>

      {/* Tabs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeTabs.length > 0 ? (
          activeTabs.map(tab => {
            // Calculate total outstanding amount for this specific room
            const totalAmount = tab.additionalCharges.reduce((sum, charge) => sum + charge.amount, 0);
            const totalOrders = tab.additionalCharges.length;

            return (
              <div key={tab.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-slate-900">Room {tab.roomNumber || tab.room || "Unassigned"}</h3>
                    <DoorClosed className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-500 font-medium">
                    {tab.guestName || tab.guest || "Unknown Guest"} • {totalOrders} {totalOrders === 1 ? 'Order' : 'Orders'}
                  </p>
                  
                  <div className="text-3xl font-black text-slate-900 mt-6 mb-6">
                    ₹{totalAmount.toFixed(2)}
                  </div>
                </div>

                <button 
                  onClick={() => handleSettleTab(tab.id, tab.guestName || tab.guest || "Unknown Guest")}
                  className="w-full py-2.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-bold border border-emerald-200 flex items-center justify-center hover:bg-emerald-100 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Settle & Close Tab
                </button>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
            <Receipt className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm font-medium text-slate-500">No active room tabs.</p>
            <p className="text-xs mt-1">Charges sent from the Service Terminal will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
