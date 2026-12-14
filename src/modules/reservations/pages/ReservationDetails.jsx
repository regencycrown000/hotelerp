import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, CalendarDays, Receipt, Clock, CheckCircle, X, CreditCard, Banknote, Smartphone, CheckCircle2, Loader2, Plus } from 'lucide-react';
import { reservationsMockData } from '../../../mock/reservationsData';
import { useGlobalState } from '../../../context/GlobalStateContext';

export default function ReservationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings, updateBookingStatus, updatePaymentStatus, updateBooking, deleteBooking } = useGlobalState();
  
  const localRes = bookings.find(b => b.id === id);
  const mockRes = reservationsMockData.reservations.find(r => r.id === id) || reservationsMockData.reservations[0];
  const initialBooking = localRes || mockRes;

  const [booking, setBooking] = useState(initialBooking);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [isProcessing, setIsProcessing] = useState(false);

  // --- NEW CUSTOM CHARGE STATES ---
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [newCharge, setNewCharge] = useState({ description: '', amount: '' });

  useEffect(() => {
    const freshRes = bookings.find(b => b.id === id);
    if (freshRes) setBooking(freshRes);
  }, [bookings, id]);

  const res = booking;

  const handleEdit = () => {
    alert("Opening reservation editor..."); 
  };

  const handleCancel = () => {
    const isConfirmed = window.confirm("Are you sure you want to cancel this booking? This action cannot be undone.");
    if (isConfirmed) {
      deleteBooking(id);
      alert("Booking has been officially cancelled.");
      navigate('/reservations');
    }
  };

  const handleCheckIn = () => {
    const isConfirmed = window.confirm("Proceed with checking in this guest?");
    if (isConfirmed) {
      updateBookingStatus(id, 'Checked-In');
      alert("Guest has been successfully checked in!");
    }
  };

  const handleCheckOut = () => {
    const isConfirmed = window.confirm("Proceed with checking out this guest?");
    if (isConfirmed) {
      updateBookingStatus(id, 'Checked-Out');
      alert("Guest has been successfully checked out!");
    }
  };

  const handleProcessPayment = () => {
    setIsProcessing(true);
    
    // Simulate a secure network request
    setTimeout(() => {
      // 1. Update local UI state
      setBooking(prev => ({ ...prev, paymentStatus: 'Paid' }));
      
      // 2. (Optional) If you wired up the GlobalStateContext, update it here!
      updatePaymentStatus(id, 'Paid');
      
      // 3. Close modal and reset
      setIsProcessing(false);
      setShowPaymentModal(false);
    }, 1500);
  };

  const handleAddCustomCharge = () => {
    if (!newCharge.description || !newCharge.amount) return;

    const chargeAmount = Number(newCharge.amount);
    
    // Create an updated charges array (if none exists, start a new one)
    const currentCharges = booking.additionalCharges || [];
    const updatedCharges = [...currentCharges, { description: newCharge.description, amount: chargeAmount }];
    
    // Calculate the new grand total
    const newTotal = Number(booking.total) + chargeAmount;

    // 1. Update the booking object
    const updatedBooking = {
      ...booking,
      additionalCharges: updatedCharges,
      total: newTotal
    };

    // 2. Update the Global Master Database (localStorage)
    updateBooking(id, updatedBooking);

    // 3. Update the UI instantly
    setBooking(updatedBooking);
    
    // 4. Reset and close modal
    setNewCharge({ description: '', amount: '' });
    setShowChargeModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/reservations" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Booking {id}</h1>
            {booking.status === 'Confirmed' ? (
              <span className="ml-3 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-200">
                Confirmed
              </span>
            ) : (
              <span className="ml-3 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                {booking.status}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handleEdit} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded text-sm font-bold hover:bg-slate-50 transition-colors">Edit</button>
          
          {booking.status === 'Confirmed' && (
            <>
              <button onClick={handleCancel} className="px-4 py-2 bg-white border border-rose-200 text-rose-600 rounded text-sm font-bold hover:bg-rose-50 transition-colors">Cancel Booking</button>
              <button onClick={handleCheckIn} className="px-4 py-2 bg-[#000082] text-white rounded text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm">Check In</button>
            </>
          )}

          {booking.status === 'Checked-In' && (
            <button onClick={handleCheckOut} className="px-4 py-2 bg-amber-500 text-white rounded text-sm font-bold hover:bg-amber-600 shadow-sm">
              Check Out
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col - Guest & Stay Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden flex divide-x divide-slate-100">
            <div className="p-6 flex-1">
              <div className="flex items-center mb-4">
                <User className="w-5 h-5 text-brand-600 mr-2" />
                <h3 className="text-base font-semibold text-slate-900">Guest Info</h3>
              </div>
              <p className="text-lg font-medium text-slate-900">{res.guestName}</p>
              <p className="text-sm text-slate-500 mt-1">Booked on {res.bookedOn || res.checkIn}</p>
              <Link to={`/guests/${res.guestId || res.guestName || res.guest || 'G-1001'}`} className="text-sm text-[#000082] font-bold hover:underline mt-3 inline-block">View Full Profile</Link>
            </div>
            <div className="p-6 flex-1 bg-slate-50">
              <div className="flex items-center mb-4">
                <CalendarDays className="w-5 h-5 text-brand-600 mr-2" />
                <h3 className="text-base font-semibold text-slate-900">Stay Details</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Check-In:</span> <span className="font-medium text-slate-900">{res.checkIn}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Check-Out:</span> <span className="font-medium text-slate-900">{res.checkOut}</span></div>
                <div className="flex justify-between pt-2 border-t border-slate-200"><span className="text-slate-500">Room Type:</span> <span className="font-medium text-slate-900">{res.roomType}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Guests:</span> <span className="font-medium text-slate-900">{res.guests} Pax</span></div>
              </div>
            </div>
          </div>

          {/* Timeline Placeholder */}
          <div className="bg-white rounded-lg shadow-card border border-slate-200 p-6">
            <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 text-brand-600 mr-2" /> Booking Timeline
            </h3>
            <div className="relative pl-4 space-y-6">
              <div className="relative">
                <span className="absolute -left-5 top-1 h-3 w-3 rounded-full bg-brand-500 ring-4 ring-white"></span>
                <p className="text-sm font-medium text-slate-900">Reservation Confirmed</p>
                <p className="text-xs text-slate-500">System • {res.bookedOn}</p>
              </div>
              <div className="relative">
                {/* The dot turns blue if checked in, stays grey if not */}
                <span className={`absolute left-0 top-1.5 w-2 h-2 rounded-full ${booking.status === 'Checked-In' || booking.status === 'Checked-Out' ? 'bg-[#000082]' : 'bg-slate-300'}`}></span>
                
                <div className="ml-5">
                  <p className={`text-sm font-bold ${booking.status === 'Checked-In' || booking.status === 'Checked-Out' ? 'text-slate-900' : 'text-slate-500'}`}>
                    {booking.status === 'Checked-In' || booking.status === 'Checked-Out' ? 'Guest Checked-In' : 'Awaiting Check-In'}
                  </p>
                  
                  {/* If checked in, show the timestamp! */}
                  {(booking.status === 'Checked-In' || booking.status === 'Checked-Out') && (
                    <p className="text-xs text-slate-500 mt-0.5">Front Desk • Just now</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col - Financials */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-card border border-slate-200 p-6">
            <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center">
              <Receipt className="w-5 h-5 text-brand-600 mr-2" /> Billing
            </h3>
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-bold text-slate-700">Payment Status</span>
              {booking?.paymentStatus === 'Paid' ? (
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-bold border border-emerald-200 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Paid
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-rose-50 text-rose-600 rounded text-xs font-bold border border-rose-200">
                  Unpaid
                </span>
              )}
            </div>
            <div className="space-y-2 text-sm mb-4 pb-4 border-b border-slate-100">
              <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">Room Revenue</span> <span className="font-medium text-slate-700">₹{(res.total * 0.9).toFixed(2)}</span></div>
              <div className="flex justify-between text-sm mb-4"><span className="text-slate-500">Taxes</span> <span className="font-medium text-slate-700">₹{(res.total * 0.1).toFixed(2)}</span></div>
            </div>

            {/* Render any custom charges dynamically */}
            {booking?.additionalCharges?.map((charge, index) => (
              <div key={index} className="flex justify-between text-sm mb-2 text-indigo-700">
                <span>+ {charge.description}</span>
                <span className="font-medium">₹{charge.amount.toFixed(2)}</span>
              </div>
            ))}

            {/* The button to open the Add Charge modal */}
            <button 
              onClick={() => setShowChargeModal(true)}
              className="flex items-center text-xs font-bold text-[#000082] hover:underline mb-4"
            >
              <Plus className="w-3 h-3 mr-1" /> Post Custom Charge
            </button>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 mb-6">
              <span className="font-bold text-slate-900">Total</span>
              <span className="text-xl font-black text-slate-900">₹{booking?.total || '5400.00'}</span>
            </div>
            <div className="mt-6">
              {booking?.paymentStatus !== 'Paid' && (
                <button 
                  onClick={() => setShowPaymentModal(true)} 
                  className="w-full mt-6 py-2.5 bg-white border-2 border-[#000082] text-[#000082] rounded-lg text-sm font-bold shadow-sm hover:bg-indigo-50 transition-colors"
                >
                  Add Payment
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* PREMIUM PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Process Payment</h3>
                <p className="text-xs text-slate-500 mt-0.5">Booking {id}</p>
              </div>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Amount Display */}
              <div className="text-center mb-8">
                <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Amount Due</span>
                <div className="text-4xl font-black text-slate-900 mt-2">
                  ₹{booking?.total || '5400.00'}
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3 mb-8">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Select Method</label>
                <div className="grid grid-cols-3 gap-3">
                  <button 
                    onClick={() => setPaymentMethod('credit_card')}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'credit_card' ? 'border-[#000082] bg-indigo-50 text-[#000082]' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                  >
                    <CreditCard className="w-6 h-6 mb-2" />
                    <span className="text-xs font-bold">Card</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('upi')}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'upi' ? 'border-[#000082] bg-indigo-50 text-[#000082]' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                  >
                    <Smartphone className="w-6 h-6 mb-2" />
                    <span className="text-xs font-bold">UPI</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'cash' ? 'border-[#000082] bg-indigo-50 text-[#000082]' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                  >
                    <Banknote className="w-6 h-6 mb-2" />
                    <span className="text-xs font-bold">Cash</span>
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button 
                onClick={handleProcessPayment}
                disabled={isProcessing}
                className="w-full flex justify-center items-center py-3.5 bg-[#000082] text-white rounded-xl text-sm font-bold shadow-md hover:bg-blue-900 transition-all disabled:opacity-70"
              >
                {isProcessing ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</>
                ) : (
                  `Charge ₹${booking?.total || '5400.00'}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD CUSTOM CHARGE MODAL */}
      {showChargeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Post Custom Charge</h3>
              <button onClick={() => setShowChargeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description (e.g. Minibar, Spa)</label>
                <input 
                  type="text" 
                  value={newCharge.description}
                  onChange={(e) => setNewCharge({...newCharge, description: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-[#000082]"
                  placeholder="Enter item or service name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
                <input 
                  type="number" 
                  min="0"
                  value={newCharge.amount}
                  onChange={(e) => setNewCharge({...newCharge, amount: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-[#000082]"
                  placeholder="0.00"
                />
              </div>

              <button 
                onClick={handleAddCustomCharge}
                className="w-full py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors mt-2"
              >
                Post Charge to Folio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
