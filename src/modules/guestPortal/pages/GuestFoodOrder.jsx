import { useState, useEffect } from 'react';
import { ChevronLeft, ShoppingCart, Plus, Minus, ChefHat, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GuestFoodOrder() {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [currentStay, setCurrentStay] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    // 1. Load the Menu Items from the PMS
    const savedItems = JSON.parse(localStorage.getItem('global_menu_items') || '[]');
    setMenuItems(savedItems);

    // 2. Identify the active guest (For prototype, grabbing the first checked-in guest)
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const activeBooking = savedBookings.find(b => b.status === 'Checked-In');
    if (activeBooking) {
      setCurrentStay(activeBooking);
    }
  }, []);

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

  const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * item.qty), 0);
  const gst = subtotal * 0.18; // 18% GST
  const grandTotal = subtotal + gst;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  // --- FILTERING ---
  const categories = ['All', 'Food', 'Beverage', 'Mini-Bar'];
  const filteredItems = menuItems.filter(item => 
    activeCategory === 'All' ? true : item.category === activeCategory
  );

  // --- SUBMIT ORDER ---
  const handlePlaceOrder = () => {
    if (!currentStay || cart.length === 0) return;

    // 1. Charge to the Guest's Room Folio
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const updatedBookings = savedBookings.map(b => {
      if (b.id === currentStay.id) {
        const currentCharges = b.additionalCharges || [];
        return {
          ...b,
          additionalCharges: [...currentCharges, { description: `In-Room Dining (${totalItems} items)`, amount: grandTotal }],
          total: Number(b.total) + grandTotal
        };
      }
      return b;
    });
    localStorage.setItem('global_bookings', JSON.stringify(updatedBookings));

    const roomStr = currentStay.roomNumber || currentStay.room || "N/A";
    const guestStr = (currentStay.guestName || currentStay.guest || "Guest").split(' ')[0];

    // 2. Send receipt to the PMS Order History / Active Tabs
    const newOrder = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
      date: new Date().toLocaleString('sv-SE').slice(0, 16),
      guestOrRoom: `Room ${roomStr} (${guestStr})`,
      items: cart.map(item => `${item.name} (${item.qty})`).join(', '),
      method: 'Room Charge (App)',
      total: grandTotal
    };

    const savedOrders = JSON.parse(localStorage.getItem('global_pos_orders') || '[]');
    localStorage.setItem('global_pos_orders', JSON.stringify([newOrder, ...savedOrders]));

    // 3. Show Success Screen
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Order Received!</h2>
        <p className="text-slate-500 mb-8">The kitchen is preparing your food. It will be delivered to Room {currentStay?.roomNumber || currentStay?.room || "N/A"} shortly.</p>
        <button 
          onClick={() => navigate('/guest-portal')}
          className="px-8 py-3.5 bg-[#1a1a2e] text-white rounded-xl font-bold shadow-lg"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center pb-32">
      <div className="w-full max-w-md bg-slate-50 min-h-screen relative shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-[#1a1a2e] text-white p-4 pt-6 sticky top-0 z-20 shadow-md">
          <div className="flex items-center">
            <button onClick={() => navigate('/guest-portal')} className="p-2 -ml-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold flex-1">In-Room Dining</h1>
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
          </div>
          
          {/* Categories */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 custom-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  activeCategory === cat 
                    ? 'bg-white text-[#1a1a2e]' 
                    : 'bg-white/10 text-white border border-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="p-4 space-y-4">
          {filteredItems.map(item => {
            const cartItem = cart.find(c => c.id === item.id);
            return (
              <div key={item.id} className="bg-white rounded-2xl p-3 flex gap-4 shadow-sm border border-slate-100">
                <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ChefHat className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight">{item.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{item.category}</p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-black text-slate-900">₹{item.price}</span>
                    
                    {cartItem ? (
                      <div className="flex items-center bg-slate-100 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id, cartItem.qty - 1)} className="w-7 h-7 flex items-center justify-center text-slate-600 bg-white rounded shadow-sm">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold">{cartItem.qty}</span>
                        <button onClick={() => updateQuantity(item.id, cartItem.qty + 1)} className="w-7 h-7 flex items-center justify-center text-slate-600 bg-white rounded shadow-sm">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => addToCart(item)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold"
                      >
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Cart Checkout Button */}
        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-30 flex justify-center">
            <div className="w-full max-w-md">
              <div className="flex justify-between text-xs text-slate-500 mb-2 px-2">
                <span>Subtotal (incl. GST)</span>
                <span className="font-bold text-slate-900">₹{grandTotal.toFixed(2)}</span>
              </div>
              <button 
                onClick={handlePlaceOrder}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center justify-between px-6 hover:bg-blue-700 active:scale-[0.98] transition-all"
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center mr-3 text-xs">
                    {totalItems}
                  </div>
                  Place Order
                </div>
                <span>Charge to Room</span>
              </button>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
