import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowLeft, Loader2, Calendar, Users, Tag } from 'lucide-react';
import { useGlobalState } from '../../../context/GlobalStateContext';
import { newId, usePms } from '../../../store/pmsStore';

export default function HoldBooking() {
  const navigate = useNavigate();
  const { bookings, addBooking, updateBookingStatus, deleteBooking } = useGlobalState();
  const [guests] = usePms('guests');
  const [roomTypes] = usePms('roomTypes');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const heldBookings = bookings.filter((b) => b.status === 'Booking On Hold' || b.status === 'Pending');

  const [formData, setFormData] = useState({
    guestId: '',
    roomTypeId: '',
    mealPlan: 'EP',
    checkIn: '',
    checkOut: '',
    adults: 2,
    extraAdults: 0,
    children: 0,
    promoCode: '',
    status: 'Pending'
  });

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      guestId: guests.some(g => g.id === prev.guestId) ? prev.guestId : (guests[0]?.id || ''),
      roomTypeId: roomTypes.some(t => t.id === prev.roomTypeId) ? prev.roomTypeId : (roomTypes[0]?.id || ''),
    }));
  }, [guests, roomTypes]);

  const selectedType = roomTypes.find(t => t.id === formData.roomTypeId);
  const baseRate = selectedType?.baseRate || 0;
  const extraAdultsCost = formData.extraAdults * (selectedType?.extraBedCost || 0);
  const childrenCost = formData.children * (selectedType?.childCost || 0);
  const subtotal = baseRate + extraAdultsCost + childrenCost;
  const discount = formData.promoCode.toUpperCase() === 'SUMMER10' ? subtotal * 0.10 : 0;
  const total = subtotal - discount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const guestName = guests.find(g => g.id === formData.guestId)?.name || 'Walk-in Guest';
    addBooking({
      id: newId('BK'),
      guestName,
      checkIn: formData.checkIn || 'TBD',
      checkOut: formData.checkOut || 'TBD',
      roomType: selectedType?.categoryName || 'Unassigned',
      roomTypeId: formData.roomTypeId,
      mealPlan: formData.mealPlan,
      roomNumber: 'Unassigned',
      total,
      status: 'Booking On Hold',
      paymentType: 'Pay at Hotel',
      bookedOn: new Date().toISOString().split('T')[0],
      guests: formData.adults + formData.extraAdults + formData.children,
      paymentStatus: 'Unpaid',
    });
    setIsSubmitting(false);
    navigate('/reservations');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
      <div className="flex-1 space-y-6">
        <div className="flex items-center bg-amber-50 p-4 rounded-lg border border-amber-200">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-amber-100 text-amber-700">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-amber-900">Hold Booking</h1>
            <p className="text-sm text-amber-700">Block inventory temporarily. The status will be marked as Pending.</p>
          </div>
        </div>

        <form id="hold-form" onSubmit={handleSubmit} className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-6 space-y-8">
            
            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4">Guest Information</h3>
              <select value={formData.guestId} onChange={e => setFormData({...formData, guestId: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500">
                {guests.length === 0 && <option value="">Walk-in Guest</option>}
                {guests.map(g => <option key={g.id} value={g.id}>{g.name} ({g.email})</option>)}
              </select>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center"><Calendar className="w-5 h-5 mr-2 text-amber-600"/> Dates & Accommodation</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-in *</label>
                  <input required type="date" value={formData.checkIn} onChange={e => setFormData({...formData, checkIn: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-out *</label>
                  <input required type="date" value={formData.checkOut} onChange={e => setFormData({...formData, checkOut: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Room Category</label>
                  <select value={formData.roomTypeId} onChange={e => setFormData({...formData, roomTypeId: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500">
                    {roomTypes.map(rt => <option key={rt.id} value={rt.id}>{rt.categoryName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Meal Plan</label>
                  <select value={formData.mealPlan} onChange={e => setFormData({...formData, mealPlan: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500">
                    <option value="EP">EP (Room Only)</option>
                    <option value="CP">CP (Breakfast)</option>
                  </select>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center"><Users className="w-5 h-5 mr-2 text-amber-600"/> Occupancy</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Adults</label>
                  <input type="number" min="1" max="2" value={formData.adults} onChange={e => setFormData({...formData, adults: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Extra Adults (+₹800)</label>
                  <input type="number" min="0" value={formData.extraAdults} onChange={e => setFormData({...formData, extraAdults: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Children (+₹700)</label>
                  <input type="number" min="0" value={formData.children} onChange={e => setFormData({...formData, children: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-amber-500" />
                </div>
              </div>
            </section>

          </div>
        </form>
      </div>

      <div className="lg:w-80 space-y-6">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 sticky top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Hold Summary</h3>
          
          <div className="space-y-3 text-sm text-slate-600 mb-6">
            <div className="flex justify-between">
              <span>Base Rate (EP)</span>
              <span className="font-medium text-slate-900">₹{baseRate}</span>
            </div>
            {extraAdultsCost > 0 && (
              <div className="flex justify-between">
                <span>Extra Adults</span>
                <span className="font-medium text-slate-900">+₹{extraAdultsCost}</span>
              </div>
            )}
            {childrenCost > 0 && (
              <div className="flex justify-between">
                <span>Children</span>
                <span className="font-medium text-slate-900">+₹{childrenCost}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3 mt-3">
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center"><Tag className="w-3 h-3 mr-1"/> Promo Code</label>
              <input type="text" placeholder="e.g. SUMMER10" value={formData.promoCode} onChange={e => setFormData({...formData, promoCode: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:ring-amber-500" />
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-bold pt-2">
                <span>Discount Applied</span>
                <span>-₹{discount}</span>
              </div>
            )}
          </div>
          
          <div className="border-t border-slate-300 pt-4 mb-6 flex justify-between items-center">
            <span className="font-bold text-slate-900">Total Due</span>
            <span className="text-xl font-black text-amber-600">₹{total}</span>
          </div>

          <button type="submit" form="hold-form" disabled={isSubmitting} className="w-full flex justify-center items-center px-6 py-3 bg-amber-600 rounded-md text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50 shadow-md">
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Clock className="w-4 h-4 mr-2" />}
            Place on Hold
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-card border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Held Bookings ({heldBookings.length})</h3>
          {heldBookings.length === 0 ? (
            <p className="text-xs text-slate-400">No bookings currently on hold.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {heldBookings.map((b) => (
                <div key={b.id} className="p-3 border border-amber-100 bg-amber-50/40 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{b.guestName || 'Guest'}</span>
                    <span>₹{Number(b.total || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-slate-500">{b.roomType} · {b.checkIn} → {b.checkOut}</div>
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => updateBookingStatus(b.id, 'Confirmed')} className="px-2.5 py-1 bg-emerald-600 text-white rounded font-bold">Confirm</button>
                    <button type="button" onClick={() => deleteBooking(b.id)} className="px-2.5 py-1 bg-rose-100 text-rose-700 rounded font-bold">Release</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
