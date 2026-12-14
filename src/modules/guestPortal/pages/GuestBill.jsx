import { useState, useEffect } from 'react';
import { ChevronLeft, Receipt, CreditCard, Download, ShieldCheck, Coffee } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GuestBill() {
  const navigate = useNavigate();
  const [currentStay, setCurrentStay] = useState(null);

  useEffect(() => {
    // Identify the active guest (Grabbing the prototype checked-in guest)
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const activeBooking = savedBookings.find(b => b.status === 'Checked-In');
    
    if (activeBooking) {
      setCurrentStay(activeBooking);
    }
  }, []);

  if (!currentStay) return null;

  // --- CALCULATIONS ---
  const additionalCharges = currentStay.additionalCharges || [];
  const additionalTotal = additionalCharges.reduce((sum, charge) => sum + charge.amount, 0);
  
  // Calculate base room total (assuming currentStay.total is the grand total, 
  // we subtract additional charges to find the original room cost)
  const grandTotal = Number(currentStay.total) || 0;
  const roomBaseTotal = grandTotal - additionalTotal;

  const roomDisplay = currentStay.roomNumber || currentStay.room || "N/A";
  const datesDisplay = currentStay.stayDates || `${currentStay.checkIn} to ${currentStay.checkOut}`;

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center pb-12">
      <div className="w-full max-w-md bg-slate-50 min-h-screen relative shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-[#1a1a2e] text-white p-4 pt-6 pb-12 rounded-b-[2rem] shadow-md shrink-0">
          <div className="flex items-center mb-6">
            <button onClick={() => navigate('/guest-portal')} className="p-2 -ml-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold flex-1">My Folio</h1>
            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center px-4">
            <p className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">Current Balance</p>
            <h2 className="text-4xl font-black tracking-tight">₹{grandTotal.toFixed(2)}</h2>
            <p className="text-xs text-white/50 mt-2 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Secure live billing
            </p>
          </div>
        </div>

        {/* Bill Breakdown */}
        <div className="flex-1 px-6 -mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-6">
            
            {/* Room Charges */}
            <div>
              <div className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
                <Receipt className="w-3.5 h-3.5 mr-1.5" /> Room Charges
              </div>
              <div className="flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold text-slate-900">Room {roomDisplay}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{datesDisplay}</p>
                </div>
                <span className="font-bold text-slate-900">₹{roomBaseTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Additional Charges (Food, Spa, etc) */}
            <div>
              <div className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
                <Coffee className="w-3.5 h-3.5 mr-1.5" /> Incidentals & F&B
              </div>
              
              {additionalCharges.length > 0 ? (
                <div className="space-y-3">
                  {additionalCharges.map((charge, index) => (
                    <div key={index} className="flex justify-between items-start text-sm">
                      <p className="text-slate-700 font-medium pr-4">{charge.description}</p>
                      <span className="font-bold text-slate-900 shrink-0">₹{charge.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">No additional charges.</p>
              )}
            </div>

            {/* Total Summary */}
            <div className="pt-4 border-t-2 border-dashed border-slate-200">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900">Total (Incl. Taxes)</span>
                <span className="text-xl font-black text-[#000082]">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

          </div>

          {/* Payment Button */}
          <button className="w-full mt-6 py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center hover:bg-blue-700 active:scale-[0.98] transition-all">
            <CreditCard className="w-5 h-5 mr-2" />
            Pay Balance & Express Checkout
          </button>
          <p className="text-[10px] text-center text-slate-400 mt-3 px-8">
            Express checkout is available until 11:00 AM on your departure date.
          </p>

        </div>
      </div>
    </div>
  );
}
