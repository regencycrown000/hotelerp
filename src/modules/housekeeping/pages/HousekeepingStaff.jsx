import { useState, useEffect } from 'react';
import { Sparkles, BedDouble, CheckCircle2, MessageSquare, Play, Check, AlertTriangle, X, Coffee, Plus, Minus, Receipt } from 'lucide-react';

export default function HousekeepingStaff() {
  const [activeTab, setActiveTab] = useState('Rooms'); 
  const [dirtyRooms, setDirtyRooms] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  
  // Maintenance Modal State
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [issueDesc, setIssueDesc] = useState('');

  // Minibar Modal State
  const [showMinibarModal, setShowMinibarModal] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [consumedItems, setConsumedItems] = useState({}); // { itemId: quantity }

  // Default Minibar items if database is empty
  const defaultMinibar = [
    { id: 'MB-1', name: 'Sparkling Water', price: 150, stock: 24 },
    { id: 'MB-2', name: 'Coca-Cola', price: 100, stock: 18 },
    { id: 'MB-3', name: 'Mixed Nuts', price: 250, stock: 12 },
    { id: 'MB-4', name: 'Chocolate Bar', price: 200, stock: 15 }
  ];

  useEffect(() => {
    const loadTasks = () => {
      const savedRooms = JSON.parse(localStorage.getItem('global_rooms') || '[]');
      const roomsToClean = savedRooms.filter(r => r.condition === 'Dirty' || r.condition === 'Cleaning');
      setDirtyRooms(roomsToClean);

      const savedRequests = JSON.parse(localStorage.getItem('global_service_requests') || '[]');
      const activeTickets = savedRequests.filter(req => req.status === 'Pending');
      setPendingRequests(activeTickets);

      // Load Inventory for Minibar
      const savedInventory = JSON.parse(localStorage.getItem('global_inventory') || '[]');
      setInventory(savedInventory.length > 0 ? savedInventory : defaultMinibar);
    };

    loadTasks();
    const interval = setInterval(loadTasks, 5000);
    return () => clearInterval(interval);
  }, []);

  // --- ROOM ACTIONS ---
  const handleUpdateRoom = (roomId, newCondition) => {
    const savedRooms = JSON.parse(localStorage.getItem('global_rooms') || '[]');
    const updatedRooms = savedRooms.map(r => 
      r.id === roomId ? { ...r, condition: newCondition } : r
    );
    localStorage.setItem('global_rooms', JSON.stringify(updatedRooms));
    setDirtyRooms(updatedRooms.filter(r => r.condition === 'Dirty' || r.condition === 'Cleaning'));
  };

  const handleCompleteTicket = (ticketId) => {
    const savedRequests = JSON.parse(localStorage.getItem('global_service_requests') || '[]');
    const updatedRequests = savedRequests.map(req => 
      req.id === ticketId ? { ...req, status: 'Completed' } : req
    );
    localStorage.setItem('global_service_requests', JSON.stringify(updatedRequests));
    setPendingRequests(updatedRequests.filter(req => req.status === 'Pending'));
  };

  // --- MAINTENANCE LOGIC ---
  const openIssueModal = (roomId) => {
    setSelectedRoom(roomId);
    setIssueDesc('');
    setShowIssueModal(true);
  };

  const submitMaintenanceIssue = () => {
    if (!issueDesc.trim()) return;

    const savedRooms = JSON.parse(localStorage.getItem('global_rooms') || '[]');
    const updatedRooms = savedRooms.map(r => 
      r.id === selectedRoom ? { ...r, condition: 'Out of Order', status: 'Maintenance' } : r
    );
    localStorage.setItem('global_rooms', JSON.stringify(updatedRooms));

    const newTicket = {
      id: `MNT-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
      room: selectedRoom,
      issue: issueDesc,
      reportedBy: 'Housekeeping',
      date: new Date().toLocaleString('sv-SE').slice(0, 16),
      status: 'Open'
    };
    const savedTickets = JSON.parse(localStorage.getItem('global_maintenance') || '[]');
    localStorage.setItem('global_maintenance', JSON.stringify([newTicket, ...savedTickets]));

    setDirtyRooms(updatedRooms.filter(r => r.condition === 'Dirty' || r.condition === 'Cleaning'));
    setShowIssueModal(false);
    alert(`Room ${selectedRoom} marked Out of Order.`);
  };

  // --- MINIBAR LOGIC ---
  const openMinibarModal = (roomId) => {
    setSelectedRoom(roomId);
    setConsumedItems({});
    setShowMinibarModal(true);
  };

  const updateConsumed = (itemId, delta) => {
    setConsumedItems(prev => {
      const current = prev[itemId] || 0;
      const next = current + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const submitMinibarBilling = () => {
    const keys = Object.keys(consumedItems);
    if (keys.length === 0) return;

    // 1. Calculate Total and Create Charge Description
    let totalCharge = 0;
    const chargeDetails = [];
    
    keys.forEach(itemId => {
      const item = inventory.find(i => i.id === itemId);
      const qty = consumedItems[itemId];
      if (item) {
        totalCharge += item.price * qty;
        chargeDetails.push(`${qty}x ${item.name}`);
      }
    });

    // 2. Post Charge to Guest Folio
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    // Find the currently checked-in guest for this room
    const activeBookingIndex = savedBookings.findIndex(b => 
      (b.room?.toString() === selectedRoom?.toString() || b.roomNumber?.toString() === selectedRoom?.toString() || `RM-${b.room}` === selectedRoom || `RM-${b.roomNumber}` === selectedRoom) 
      && b.status === 'Checked-In'
    );

    if (activeBookingIndex >= 0) {
      const currentCharges = savedBookings[activeBookingIndex].additionalCharges || [];
      savedBookings[activeBookingIndex].additionalCharges = [
        ...currentCharges, 
        { description: `Minibar: ${chargeDetails.join(', ')}`, amount: totalCharge }
      ];
      savedBookings[activeBookingIndex].total = Number(savedBookings[activeBookingIndex].total || 0) + totalCharge;
      localStorage.setItem('global_bookings', JSON.stringify(savedBookings));
      
      alert(`₹${totalCharge.toFixed(2)} successfully charged to Room ${selectedRoom}'s folio.`);
    } else {
      alert(`Minibar restocked. (Note: No active guest was found to charge in Room ${selectedRoom}).`);
    }

    // 3. Optional: Deduct from global inventory (can be added later)
    
    setShowMinibarModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center pb-12">
      <div className="w-full max-w-md bg-slate-50 min-h-screen relative shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-[#1a1a2e] text-white p-6 pb-8 rounded-b-[2rem] shadow-lg shrink-0">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Staff Portal</p>
              <h1 className="text-2xl font-black">Housekeeping</h1>
            </div>
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-emerald-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setActiveTab('Rooms')}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                activeTab === 'Rooms' ? 'bg-white text-[#1a1a2e] border-white' : 'bg-white/10 text-white border-white/20'
              }`}
            >
              <BedDouble className="w-6 h-6 mb-2" />
              <span className="text-2xl font-black leading-none mb-1">{dirtyRooms.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Rooms to Clean</span>
            </button>
            <button 
              onClick={() => setActiveTab('Tickets')}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center transition-colors relative ${
                activeTab === 'Tickets' ? 'bg-white text-[#1a1a2e] border-white' : 'bg-white/10 text-white border-white/20'
              }`}
            >
              <MessageSquare className="w-6 h-6 mb-2" />
              <span className="text-2xl font-black leading-none mb-1">{pendingRequests.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Guest Tickets</span>
              
              {pendingRequests.length > 0 && activeTab !== 'Tickets' && (
                <span className="absolute top-3 right-3 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          
          {activeTab === 'Rooms' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Assigned Rooms</h3>
              {dirtyRooms.length > 0 ? (
                dirtyRooms.map(room => (
                  <div key={room.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-black text-xl text-slate-900">Room {room.roomNumber || room.id}</h4>
                        <p className="text-xs text-slate-500 mt-1">{room.status} • {room.categoryName || room.type}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                          room.condition === 'Cleaning' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-rose-50 text-rose-600 border-rose-200'
                        }`}>
                          {room.condition}
                        </span>
                        
                        {/* New Actions Menu */}
                        <div className="flex flex-col items-end mt-1 gap-1.5">
                          <button 
                            onClick={() => openMinibarModal(room.id)}
                            className="text-[10px] font-bold text-blue-600 flex items-center hover:underline"
                          >
                            <Coffee className="w-3 h-3 mr-1" /> Restock Minibar
                          </button>
                          <button 
                            onClick={() => openIssueModal(room.id)}
                            className="text-[10px] font-bold text-amber-600 flex items-center hover:underline"
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" /> Report Issue
                          </button>
                        </div>
                      </div>
                    </div>

                    {room.condition === 'Dirty' ? (
                      <button 
                        onClick={() => handleUpdateRoom(room.id, 'Cleaning')}
                        className="w-full py-3.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-bold flex items-center justify-center hover:bg-blue-100 transition-colors"
                      >
                        <Play className="w-4 h-4 mr-2" /> Start Cleaning
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleUpdateRoom(room.id, 'Clean')}
                        className="w-full py-3.5 bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/30 flex items-center justify-center hover:bg-emerald-600 transition-colors"
                      >
                        <Check className="w-5 h-5 mr-2" /> Mark Room as Clean
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">All assigned rooms are clean!</p>
                </div>
              )}
            </div>
          )}

          {/* ... Tickets Tab remains unchanged ... */}
          {activeTab === 'Tickets' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Live Service Tickets</h3>
              {pendingRequests.length > 0 ? (
                pendingRequests.map(req => (
                  <div key={req.id} className="bg-white rounded-2xl p-5 shadow-sm border border-blue-100">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-black text-lg text-slate-900">Room {req.room}</h4>
                      <span className="text-[10px] font-bold text-slate-400">{req.time}</span>
                    </div>
                    <div className="space-y-2 mb-4">
                      {req.items && req.items.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {req.items.map((item, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200">
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                      {req.note && <p className="text-sm text-slate-600 italic">"{req.note}"</p>}
                    </div>
                    <button 
                      onClick={() => handleCompleteTicket(req.id)}
                      className="w-full py-3.5 bg-slate-900 text-white rounded-xl text-sm font-bold flex items-center justify-center hover:bg-slate-800 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Complete Request
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No pending guest requests.</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* MINIBAR MODAL */}
        {showMinibarModal && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 mb-4 flex flex-col max-h-[80vh]">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-blue-50 text-blue-900 shrink-0">
                <div className="flex items-center font-bold text-sm">
                  <Coffee className="w-4 h-4 mr-2" /> Restock Minibar: Room {selectedRoom}
                </div>
                <button onClick={() => setShowMinibarModal(false)} className="opacity-50 hover:opacity-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-4 overflow-y-auto flex-1 bg-slate-50">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Items Consumed</p>
                <div className="space-y-3">
                  {inventory.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div>
                        <p className="font-bold text-sm text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">₹{item.price}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => updateConsumed(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-sm w-4 text-center">
                          {consumedItems[item.id] || 0}
                        </span>
                        <button 
                          onClick={() => updateConsumed(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-white border-t border-slate-100 shrink-0">
                <button 
                  onClick={submitMinibarBilling}
                  disabled={Object.keys(consumedItems).length === 0}
                  className="w-full py-3.5 bg-[#1a1a2e] text-white rounded-xl text-sm font-bold shadow-md hover:bg-[#111122] disabled:opacity-50 transition-colors flex items-center justify-center"
                >
                  <Receipt className="w-4 h-4 mr-2" />
                  Post Charges to Room
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Maintenance Issue Modal (Remains Unchanged) */}
        {showIssueModal && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 mb-4">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-amber-50 text-amber-800">
                <div className="flex items-center font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 mr-2" /> Report Issue: Room {selectedRoom}
                </div>
                <button onClick={() => setShowIssueModal(false)} className="opacity-50 hover:opacity-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5">
                <label className="block text-xs font-bold text-slate-700 mb-2">What needs to be fixed?</label>
                <textarea 
                  value={issueDesc}
                  onChange={(e) => setIssueDesc(e.target.value)}
                  placeholder="e.g. Broken AC, Leaking shower head..."
                  className="w-full h-24 p-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-amber-500 resize-none mb-4"
                ></textarea>
                <button 
                  onClick={submitMaintenanceIssue}
                  className="w-full py-3 bg-amber-500 text-white rounded-xl text-sm font-bold shadow-md hover:bg-amber-600 transition-colors"
                >
                  Submit to Maintenance
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
