import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Calendar, Users, Tag, PlusCircle, UserPlus } from 'lucide-react';
import { guestService } from '../../../services/guestService';
import { reservationService } from '../../../services/reservationService';
import { useGlobalState } from '../../../context/GlobalStateContext';
import { datesBetween, getRate, normalizeRoom, read, usePms } from '../../../store/pmsStore';

export default function CreateReservation() {
  const navigate = useNavigate();
  const { addBooking } = useGlobalState();
  const [guests, setGuests] = useState([]);
  const [roomTypes] = usePms('roomTypes');
  const [ratePlans] = usePms('ratePlans');
  const [channelRates] = usePms('rates');
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customDiscount, setCustomDiscount] = useState('');
  const [specificRoom, setSpecificRoom] = useState('');
  const [availableRooms, setAvailableRooms] = useState([]);

  // Mock database of available Add-Ons
  const availableAddOns = [
    { id: 'ADD-1', name: 'Airport Pickup', price: 1500 },
    { id: 'ADD-2', name: 'Luxury Spa Package', price: 3500 },
    { id: 'ADD-3', name: 'Candlelight Dinner', price: 2500 },
    { id: 'ADD-4', name: 'Extra Bed', price: 800 }
  ];

  const [formData, setFormData] = useState({
    guestId: '',
    roomTypeId: read('roomTypes')[0]?.id || '',
    mealPlan: 'EP',
    checkIn: '',
    checkOut: '',
    adults: 2,
    extraAdults: 0,
    children: 0,
    promoCode: '',
    addOns: [] // NEW: Array to hold selected add-ons
  });

  useEffect(() => {
    const fetchGuests = async () => {
      // Pull from local storage to sync with GuestDirectory
      const savedGuests = JSON.parse(localStorage.getItem('global_guests') || '[]');
      if (savedGuests.length > 0) {
        setGuests(savedGuests);
        setFormData(prev => ({ ...prev, guestId: savedGuests[0].id }));
        setIsLoadingGuests(false);
      } else {
        try {
          const data = await guestService.getAllGuests();
          setGuests(data);
          if (data.length > 0) setFormData(prev => ({ ...prev, guestId: data[0].id }));
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoadingGuests(false);
        }
      }

      // Fetch global rooms for the dropdown
      // Rooms come from Rooms List; skip occupied rooms and rooms closed by housekeeping.
      setAvailableRooms(read('rooms').map(normalizeRoom).filter(r =>
        r.status !== 'Occupied' && r.status !== 'Maintenance' && r.hkStatus !== 'Repair Required' && r.hkStatus !== 'Closed for Maintenance'));
    };
    fetchGuests();
  }, []);

  const handleAddOnToggle = (addon) => {
    setFormData(prev => {
      const exists = prev.addOns.find(a => a.id === addon.id);
      if (exists) {
        return { ...prev, addOns: prev.addOns.filter(a => a.id !== addon.id) };
      } else {
        return { ...prev, addOns: [...prev.addOns, addon] };
      }
    });
  };

  // Live Price Calculator
  // Priced from the Booking Engine rates of the selected room type and meal plan, per night.
  const selectedType = roomTypes.find(t => t.id === formData.roomTypeId);
  const typePlans = ratePlans.filter(p => p.roomTypeId === formData.roomTypeId && p.status === 'Active');
  const selectedPlan = typePlans.find(p => p.rateType === formData.mealPlan) || typePlans[0];
  const nights = formData.checkIn && formData.checkOut && formData.checkOut > formData.checkIn
    ? datesBetween(formData.checkIn, formData.checkOut).slice(0, -1)
    : [];
  const nightRates = nights.map(d => getRate(channelRates, selectedPlan?.id, 'Booking Engine', d, selectedType));
  const baseRate = nights.length
    ? nightRates.reduce((sum, r) => sum + Number(Number(formData.adults) >= 2 ? r.person2 : r.person1), 0)
    : Number(selectedType?.baseRate || 0);
  const nightCount = Math.max(1, nights.length);
  const extraAdultsCost = (Number(formData.extraAdults) || 0) * Number(selectedType?.extraBedCost || 0) * nightCount;
  const childrenCost = (Number(formData.children) || 0) * Number(selectedType?.childCost || 0) * nightCount;
  const addOnsCost = formData.addOns.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  
  const subtotal = baseRate + extraAdultsCost + childrenCost + addOnsCost;
  const promoDiscount = formData.promoCode.toUpperCase() === 'SUMMER10' ? subtotal * 0.10 : 0;
  const discount = promoDiscount + (Number(customDiscount) || 0);
  const total = Math.max(0, subtotal - discount);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
      // Unique across devices: time-based plus random, e.g. RES-MXP3K2A7Q41.
      const newId = `RES-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`;
      const guestName = guests.find(g => g.id === formData.guestId)?.name || "Guest";
      
      const newBooking = {
        id: newId,
        guestName: guestName,
        checkIn: formData.checkIn || "TBD",
        checkOut: formData.checkOut || "TBD",
        roomType: selectedType?.categoryName || "Unassigned",
        roomTypeId: formData.roomTypeId,
        mealPlan: selectedPlan?.rateType || formData.mealPlan,
        roomNumber: specificRoom || "Unassigned",
        total: total,
        status: "Confirmed",
        bookedOn: new Date().toISOString().split('T')[0],
        guests: formData.adults + formData.extraAdults + formData.children,
        paymentStatus: "Unpaid"
      };
  
      addBooking(newBooking);
  
      alert(`Success! Booking ${newId} confirmed.`);
      navigate('/reservations');
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
      <div className="flex-1 space-y-6">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-slate-100 text-slate-500">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Make a Reservation</h1>
            <p className="text-sm text-slate-500">Advanced booking with dynamic rates, add-ons, and meal plans.</p>
          </div>
        </div>

        <form id="booking-form" onSubmit={handleSubmit} className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
          <div className="p-6 space-y-8">
            
            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4">Guest Selection</h3>
              {isLoadingGuests ? <Loader2 className="animate-spin w-5 h-5 text-brand-600" /> : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Guest Selection *</label>
                  <div className="flex gap-2">
                    <select value={formData.guestId} onChange={e => setFormData({...formData, guestId: e.target.value})} className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082] bg-white">
                      {guests.map(g => <option key={g.id} value={g.id}>{g.name} ({g.email})</option>)}
                    </select>
                    
                    <button 
                      type="button"
                      onClick={() => navigate('/guests/directory')} 
                      className="flex items-center px-4 py-2 bg-slate-100 text-[#000082] font-bold text-sm rounded border border-slate-200 hover:bg-slate-200 transition-colors whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4 mr-2" /> New Guest
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center"><Calendar className="w-5 h-5 mr-2 text-brand-600"/> Dates & Accommodation</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-in *</label>
                  <input required type="date" value={formData.checkIn} onChange={e => setFormData({...formData, checkIn: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-out *</label>
                  <input required type="date" value={formData.checkOut} onChange={e => setFormData({...formData, checkOut: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Room Category</label>
                  <select value={formData.roomTypeId} onChange={e => { setFormData({...formData, roomTypeId: e.target.value}); setSpecificRoom(''); }} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm">
                    {roomTypes.filter(t => t.status === 'Active').map(t => (
                      <option key={t.id} value={t.id}>{t.categoryName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Meal Plan</label>
                  <select value={selectedPlan?.rateType || ''} onChange={e => setFormData({...formData, mealPlan: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm">
                    {typePlans.length === 0 && <option value="">No rate plan</option>}
                    {typePlans.map(p => <option key={p.id} value={p.rateType}>{p.rateType}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assign Specific Room</label>
                  <select 
                    value={specificRoom}
                    onChange={(e) => setSpecificRoom(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082] bg-white"
                  >
                    <option value="">Auto-Assign at Check-In (Recommended)</option>
                    <optgroup label="Available Rooms">
                      {availableRooms.filter(room => room.categoryName === selectedType?.categoryName).map(room => (
                        <option key={room.id} value={room.roomNumber}>
                          Room {room.roomNumber} ({room.categoryName}){room.hkStatus === 'Dirty' ? ' – dirty' : ''}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center"><Users className="w-5 h-5 mr-2 text-brand-600"/> Occupancy</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Adults</label>
                  <input type="number" min="1" max="2" value={formData.adults} onChange={e => setFormData({...formData, adults: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Extra Adults (+₹800)</label>
                  <input type="number" min="0" value={formData.extraAdults} onChange={e => setFormData({...formData, extraAdults: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Children (+₹700)</label>
                  <input type="number" min="0" value={formData.children} onChange={e => setFormData({...formData, children: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" />
                </div>
              </div>
            </section>

            {/* NEW: Add-On Services Section */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4 flex items-center"><PlusCircle className="w-5 h-5 mr-2 text-brand-600"/> Add-On Services</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {availableAddOns.map(addon => (
                  <label key={addon.id} className="flex items-center p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-brand-600 border-slate-300 rounded focus:ring-brand-500"
                      checked={formData.addOns.some(a => a.id === addon.id)}
                      onChange={() => handleAddOnToggle(addon)}
                    />
                    <div className="ml-3 flex-1 flex justify-between">
                      <span className="text-sm font-medium text-slate-900">{addon.name}</span>
                      <span className="text-sm text-slate-500">+₹{addon.price}</span>
                    </div>
                  </label>
                ))}
              </div>
            </section>

          </div>
        </form>
      </div>

      <div className="lg:w-80 space-y-6">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 sticky top-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Booking Summary</h3>
          
          <div className="space-y-3 text-sm text-slate-600 mb-6">
            <div className="flex justify-between">
              <span>Room Rate ({selectedPlan?.rateType || 'EP'}{nights.length ? `, ${nights.length} night${nights.length > 1 ? 's' : ''}` : ''})</span>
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
            
            {/* NEW: Render selected add-ons in the receipt */}
            {formData.addOns.map(addon => (
              <div key={addon.id} className="flex justify-between text-brand-700">
                <span>{addon.name}</span>
                <span className="font-medium">+₹{addon.price}</span>
              </div>
            ))}

            <div className="border-t border-slate-200 pt-3 mt-3">
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center"><Tag className="w-3 h-3 mr-1"/> Promo Code</label>
              <input type="text" placeholder="e.g. SUMMER10" value={formData.promoCode} onChange={e => setFormData({...formData, promoCode: e.target.value})} className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm" />
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <label className="flex items-center text-xs font-bold text-slate-700 mb-1">
                <Tag className="w-3 h-3 mr-1 text-slate-400" /> Manual Discount (₹)
              </label>
              <input 
                type="number" 
                min="0"
                value={customDiscount}
                onChange={(e) => setCustomDiscount(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:ring-[#000082]" 
                placeholder="e.g. 500" 
              />
            </div>

            {promoDiscount > 0 && (
              <div className="flex justify-between text-green-600 font-bold pt-2 mt-2">
                <span>Promo Discount</span>
                <span>-₹{promoDiscount}</span>
              </div>
            )}
          </div>
          
          <div className="flex justify-between items-center mt-6 mb-4">
            <span className="font-bold text-slate-900">Total Due</span>
            <span className="text-2xl font-black text-slate-900">
              ₹{total}
            </span>
          </div>

          <button type="submit" form="booking-form" disabled={isSubmitting} className="w-full flex justify-center items-center px-6 py-3 bg-brand-600 rounded-md text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50">
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Confirm Booking
          </button>
        </div>
      </div>
    </div>
  );
}
