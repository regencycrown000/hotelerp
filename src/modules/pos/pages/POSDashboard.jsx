import { useState } from 'react';
import { Search, ShoppingCart, User, CreditCard, Trash2 } from 'lucide-react';
import { posInventoryMockData } from '../../../mock/posInventoryData';

export default function POSDashboard() {
  const { posCategories, posItems } = posInventoryMockData;
  const [activeCategory, setActiveCategory] = useState('All');
  const [cart, setCart] = useState([]);
  
  const filteredItems = posItems.filter(item => 
    activeCategory === 'All' || item.category === activeCategory
  );

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(c => c.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = subtotal * 0.10;
  const total = subtotal + tax;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      
      {/* Left Area: Menu & Categories */}
      <div className="flex-1 flex flex-col bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        {/* Header & Search */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Point of Sale</h2>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search items..." className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-brand-500" />
          </div>
        </div>

        {/* Categories */}
        <div className="flex overflow-x-auto p-4 border-b border-slate-100 gap-2 shrink-0 custom-scrollbar">
          {posCategories.map(cat => (
            <button 
              key={cat} 
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Item Grid */}
        <div className="p-4 flex-1 overflow-y-auto bg-slate-50">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <button 
                key={item.id} 
                onClick={() => addToCart(item)}
                className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center hover:border-brand-500 hover:shadow-md transition-all active:scale-95"
              >
                <span className="text-4xl mb-3">{item.image}</span>
                <span className="text-sm font-semibold text-slate-900 text-center mb-1">{item.name}</span>
                <span className="text-sm font-bold text-brand-600">${item.price.toFixed(2)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Area: Cart/Order Panel */}
      <div className="w-full lg:w-96 bg-white rounded-lg shadow-card border border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-200 bg-brand-900 text-white flex items-center justify-between rounded-t-lg">
          <h2 className="text-lg font-bold flex items-center"><ShoppingCart className="w-5 h-5 mr-2"/> Current Order</h2>
          <span className="bg-brand-700 px-2 py-1 rounded text-xs font-bold">{cart.length} Items</span>
        </div>

        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-md">
            <div className="flex items-center text-sm font-medium text-slate-700">
              <User className="w-4 h-4 mr-2 text-brand-600" /> Select Guest / Room
            </div>
            <button className="text-xs font-bold text-brand-600 hover:text-brand-800">Assign</button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
              <p className="text-sm">Order is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-md border border-slate-100">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">${item.price.toFixed(2)} x {item.qty}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-bold text-slate-900">${(item.price * item.qty).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 rounded-b-lg">
          <div className="space-y-2 mb-4 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span> <span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-slate-600"><span>Tax (10%)</span> <span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total</span> <span>${total.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button disabled={cart.length === 0} className="flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50">
              <CreditCard className="w-4 h-4 mr-2" /> Pay Now
            </button>
            <button disabled={cart.length === 0} className="flex justify-center items-center py-2 px-4 border border-transparent rounded-md text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50">
              Charge to Room
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
