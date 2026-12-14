import { useState } from 'react';
import { Search, ShoppingCart, Plus, Minus, Trash2, UtensilsCrossed, User, PauseCircle, PlayCircle } from 'lucide-react';
import { newId, usePms } from '../../../store/pmsStore';

export default function ServiceTerminal() {
  // --- STATE ---
  const [menuItems] = usePms('menuItems');
  const [bookings, setBookings] = usePms('bookings');
  const [, setOrders] = usePms('posOrders');
  const [heldOrders, setHeldOrders] = usePms('heldOrders');
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // For the "Charge to Room" dropdown
  const checkedInGuests = bookings.filter(b => b.status === 'Checked-In');
  const [selectedGuest, setSelectedGuest] = useState('');

  const categories = ['All', 'Food', 'Beverage', 'Mini-Bar', 'Spa & Services'];

  // --- CART LOGIC ---
  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem.id === item.id);
      if (existing) {
        return prev.map(cartItem => 
          cartItem.id === item.id ? { ...cartItem, qty: cartItem.qty + 1 } : cartItem
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQuantity = (id, newQty) => {
    if (newQty < 1) {
      setCart(prev => prev.filter(item => item.id !== id));
    } else {
      setCart(prev => prev.map(item => 
        item.id === id ? { ...item, qty: newQty } : item
      ));
    }
  };

  // --- CALCULATIONS ---
  const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * item.qty), 0);
  const gst = subtotal * 0.18; // 18% GST calculation
  const grandTotal = subtotal + gst;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  // --- FILTERING ---
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // --- CHECKOUT ACTIONS ---
  const handleCheckout = (method) => {
    if (cart.length === 0) return;
    
    if (method === 'room' && !selectedGuest) {
      alert("Please select a guest/room to charge this order to.");
      return;
    }

    // 1. Find the guest details if charging to room
    const guestDetails = method === 'room' 
      ? checkedInGuests.find(g => g.id === selectedGuest) 
      : null;

    // 2. Charge to Room Logic (Updates the reservation folio)
    if (method === 'room' && guestDetails) {
      setBookings(prev => prev.map(b => {
        if (b.id === selectedGuest) {
          const currentCharges = b.additionalCharges || [];
          return {
            ...b,
            additionalCharges: [...currentCharges, { description: `POS Order (${totalItems} items)`, amount: grandTotal }],
            total: Number(b.total) + grandTotal
          };
        }
        return b;
      }));
    }

    // 3. NEW: Save the Order Receipt to the Order History Ledger!
    const newOrder = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
      date: new Date().toLocaleString('sv-SE').slice(0, 16), // YYYY-MM-DD HH:mm
      guestOrRoom: method === 'room' ? `${guestDetails.roomNumber || guestDetails.room || "No Room"} (${guestDetails.guestName || guestDetails.guest || "Unknown"})` : 'Walk-in',
      items: cart.map(item => `${item.name} (${item.qty})`).join(', '),
      method: method === 'room' ? 'Room Charge' : 'Pay Now',
      total: grandTotal
    };

    setOrders(prev => [newOrder, ...prev]);

    alert(method === 'room' ? `Order charged to ${guestDetails.roomNumber || guestDetails.room || "No Room"}!` : "Payment processed successfully!");

    // 4. Reset Terminal
    setCart([]);
    setSelectedGuest('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-[1600px] mx-auto h-[calc(100vh-100px)]">
      
      {/* LEFT PANEL: Menu & Terminal */}
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Terminal Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Service Terminal</h1>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-[#000082] outline-none"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex gap-2 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                activeCategory === cat 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Item Grid */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50">
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredItems.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => addToCart(item)}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-[#000082]/50 transition-all cursor-pointer group flex flex-col"
                >
                  <div className="h-32 bg-slate-100 relative overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <UtensilsCrossed className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-black text-slate-900 shadow-sm">
                      ₹{item.price}
                    </div>
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <h3 className="font-bold text-slate-800 text-sm leading-tight">{item.name}</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mt-2">{item.category}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <UtensilsCrossed className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm font-medium">No items found.</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Cart / Current Order */}
      <div className="w-full lg:w-96 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden shrink-0">
        
        {/* Cart Header */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
          <div className="flex items-center font-bold">
            <ShoppingCart className="w-5 h-5 mr-2" /> Current Order
          </div>
          <span className="bg-slate-700 px-2 py-1 rounded text-xs font-bold">{totalItems} Items</span>
        </div>

        {/* Guest Selector for Folio Charge */}
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select 
              value={selectedGuest}
              onChange={(e) => setSelectedGuest(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-[#000082] outline-none"
            >
              <option value="">Select Guest / Room (Optional for Pay Now)</option>
              {checkedInGuests.map(guest => (
                <option key={guest.id} value={guest.id}>
                  {guest.guestName || guest.guest || "Unknown Guest"} - {guest.roomNumber || guest.room || "No Room"} ({guest.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length > 0 ? (
            cart.map(item => (
              <div key={item.id} className="flex items-center justify-between bg-white p-3 border border-slate-100 rounded-lg shadow-sm">
                <div className="flex-1 pr-3">
                  <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                  <p className="text-xs text-slate-500 font-medium">₹{item.price}</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg">
                    <button onClick={() => updateQuantity(item.id, item.qty - 1)} className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-slate-900">{item.qty}</span>
                    <button onClick={() => updateQuantity(item.id, item.qty + 1)} className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="w-16 text-right font-black text-slate-900 text-sm">
                    ₹{item.price * item.qty}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-50">
              <ShoppingCart className="w-16 h-16 mb-4" />
              <p className="text-sm font-medium">Order is empty</p>
            </div>
          )}
        </div>

        {/* Checkout Summary */}
        <div className="p-5 border-t border-slate-200 bg-white">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>GST (18%)</span>
              <span className="font-medium">₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-end pt-2 border-t border-slate-100 mt-2">
              <span className="font-bold text-slate-900 text-lg">Total</span>
              <span className="font-black text-slate-900 text-2xl tracking-tight">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                if (!cart.length) return;
                setHeldOrders((prev) => [{ id: newId('HOLD'), items: cart, guestId: selectedGuest, heldAt: new Date().toISOString() }, ...prev]);
                setCart([]);
              }}
              disabled={cart.length === 0}
              className="py-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-bold hover:bg-amber-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
            >
              <PauseCircle className="w-4 h-4" /> Hold Order
            </button>
            <button 
              onClick={() => handleCheckout('pay_now')}
              disabled={cart.length === 0}
              className="py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Pay Now
            </button>
            <button 
              onClick={() => handleCheckout('room')}
              disabled={cart.length === 0}
              className="py-3 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              Charge Room
            </button>
          </div>
          {heldOrders.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 max-h-28 overflow-y-auto">
              <div className="text-[11px] font-bold text-slate-400 uppercase">Held Orders ({heldOrders.length})</div>
              {heldOrders.map((h) => (
                <div key={h.id} className="flex items-center justify-between text-xs bg-amber-50/60 px-2.5 py-1.5 rounded border border-amber-100">
                  <span className="font-medium text-slate-700">{h.items.length} item(s) · ₹{h.items.reduce((s, i) => s + Number(i.price) * i.qty, 0)}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCart(h.items);
                        if (h.guestId) setSelectedGuest(h.guestId);
                        setHeldOrders((prev) => prev.filter((x) => x.id !== h.id));
                      }}
                      className="text-[#000082] font-bold inline-flex items-center gap-0.5 hover:underline"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeldOrders((prev) => prev.filter((x) => x.id !== h.id))}
                      className="text-rose-600 hover:underline"
                    >
                      Drop
                    </button>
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
