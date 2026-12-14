import { useState, useEffect } from 'react';
import { Search, CreditCard, Receipt, DoorOpen, CheckCircle2, ChevronRight } from 'lucide-react';

export default function CheckOut() {
  const [activeGuests, setActiveGuests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuest, setSelectedGuest] = useState(null);

  // Load guests on mount
  useEffect(() => {
    loadActiveGuests();
  }, []);

  const loadActiveGuests = () => {
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const checkedIn = savedBookings.filter(b => b.status === 'Checked-In');
    setActiveGuests(checkedIn);
  };

  // --- ACTIONS ---
  const handleProcessCheckout = () => {
    if (!selectedGuest) return;

    const guestNameStr = selectedGuest.guestName || selectedGuest.guest || "Guest";
    const roomStr = selectedGuest.roomNumber || selectedGuest.room || "N/A";

    if (!window.confirm(`Process payment and check out ${guestNameStr}?`)) return;

    // 1. Update the Booking Status to 'Checked-Out'
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const updatedBookings = savedBookings.map(b => 
      b.id === selectedGuest.id ? { ...b, status: 'Checked-Out' } : b
    );
    localStorage.setItem('global_bookings', JSON.stringify(updatedBookings));

    // 2. Automate Housekeeping: Flip the room to 'Dirty' and 'Vacant'
    const savedRooms = JSON.parse(localStorage.getItem('global_rooms') || '[]');
    const updatedRooms = savedRooms.map(r => {
      // Assuming room ID matches the string in booking (e.g., "101" or "RM-101")
      if (r.id.toString() === roomStr.toString() || r.id === `RM-${roomStr}`) {
        return { ...r, condition: 'Dirty', status: 'Available' };
      }
      return r;
    });
    localStorage.setItem('global_rooms', JSON.stringify(updatedRooms));

    // 3. Reset UI
    alert(`${guestNameStr} has been successfully checked out. Room ${roomStr} is now flagged as Dirty for housekeeping.`);
    
    // --- WHATSAPP AUTOMATION: CHECK-OUT TRIGGER ---
    const checkoutMessage = `Thank you for staying at LUXPMS, ${guestNameStr}. Attached is your final folio PDF for Room ${roomStr}. Safe travels!`;

    const newLog = {
      id: 'wa_' + Date.now(),
      timestamp: new Date().toISOString(),
      type: 'check_out',
      guestName: guestNameStr,
      roomNumber: roomStr,
      message: checkoutMessage
    };

    const existingLogs = JSON.parse(localStorage.getItem('global_whatsapp_logs')) || [];
    localStorage.setItem('global_whatsapp_logs', JSON.stringify([...existingLogs, newLog]));
    window.dispatchEvent(new Event('whatsapp_log_updated'));
    
    alert("WhatsApp Digital Folio Sent");
    // ----------------------------------------------
    
    setSelectedGuest(null);
    loadActiveGuests();
  };

  // --- FILTERING ---
  const filteredGuests = activeGuests.filter(guest => {
    const guestNameStr = guest.guestName || guest.guest || "";
    const roomStr = (guest.roomNumber || guest.room || "").toString();
    return guestNameStr.toLowerCase().includes(searchQuery.toLowerCase()) || 
           roomStr.includes(searchQuery);
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 h-[calc(100vh-100px)] flex flex-col">
      {/* Header */}
      <div className="shrink-0">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Departures & Check-Out</h1>
        <p className="text-sm text-slate-500 mt-1">Process final payments and release rooms to housekeeping.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Left: Active Guests Queue */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by name or room..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-[#000082]"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredGuests.length > 0 ? (
              filteredGuests.map(guest => {
                const guestNameStr = guest.guestName || guest.guest || "Guest";
                const roomStr = guest.roomNumber || guest.room || "N/A";
                return (
                <button
                  key={guest.id}
                  onClick={() => setSelectedGuest(guest)}
                  className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between ${
                    selectedGuest?.id === guest.id 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-slate-900">{guestNameStr}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Room {roomStr}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              )})
            ) : (
              <div className="p-8 text-center text-slate-400">
                <DoorOpen className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">No active departures.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Folio & Payment Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          {selectedGuest ? (
            <>
              <div className="p-6 border-b border-slate-100 bg-[#1a1a2e] text-white shrink-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedGuest.guestName || selectedGuest.guest || "Guest"}</h2>
                    <p className="text-slate-400 text-sm mt-1">Room {selectedGuest.roomNumber || selectedGuest.room || "N/A"} • {selectedGuest.checkOut || (selectedGuest.stayDates ? selectedGuest.stayDates.split(' to ')[1] : 'N/A')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Balance Due</p>
                    <p className="text-3xl font-black">₹{Number(selectedGuest.total || 0).toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-6 overflow-y-auto bg-slate-50">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 max-w-2xl mx-auto">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                    <Receipt className="w-4 h-4 mr-2" /> Final Folio Breakdown
                  </h3>
                  
                  {/* Room Charge */}
                  <div className="flex justify-between items-center py-3 border-b border-slate-100">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">Room Accommodation</p>
                      <p className="text-xs text-slate-500">Base rate + taxes</p>
                    </div>
                    <span className="font-medium text-slate-900 text-sm">
                      ₹{(Number(selectedGuest.total) - (selectedGuest.additionalCharges || []).reduce((a, b) => a + b.amount, 0)).toFixed(2)}
                    </span>
                  </div>

                  {/* Incidentals */}
                  {(selectedGuest.additionalCharges || []).map((charge, idx) => (
                    <div key={idx} className="flex justify-between items-center py-3 border-b border-slate-100">
                      <p className="font-bold text-slate-700 text-sm">{charge.description}</p>
                      <span className="font-medium text-slate-900 text-sm">₹{charge.amount.toFixed(2)}</span>
                    </div>
                  ))}

                  {/* Total */}
                  <div className="flex justify-between items-center pt-4 mt-2">
                    <span className="font-black text-slate-900 text-lg">Grand Total</span>
                    <span className="font-black text-[#000082] text-xl">₹{Number(selectedGuest.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 bg-white shrink-0 flex justify-end gap-3">
                <button className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors">
                  Print Receipt
                </button>
                <button 
                  onClick={handleProcessCheckout}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 transition-colors flex items-center"
                >
                  <CreditCard className="w-4 h-4 mr-2" /> Process Payment & Check Out
                </button>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50">
              <CheckCircle2 className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-sm font-medium text-slate-500">Select a guest from the queue to process their checkout.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
