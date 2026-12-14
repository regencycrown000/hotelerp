import { useState, useEffect } from 'react';
import { Save, ImagePlus, Trash2, UtensilsCrossed } from 'lucide-react';

export default function MenuSetup() {
  // --- STATE ---
  const [menuItems, setMenuItems] = useState([]);
  
  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    category: 'Food',
    image: null // This will hold our Base64 image string
  });

  // --- LIFECYCLE ---
  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem('global_menu_items') || '[]');
    setMenuItems(savedItems);
  }, []);

  // --- ACTIONS ---
  
  // Convert uploaded image file to a Base64 string for LocalStorage
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem({ ...newItem, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = () => {
    if (!newItem.name || !newItem.price) {
      alert("Please enter a name and price.");
      return;
    }

    const itemToSave = {
      ...newItem,
      id: `ITEM-${Date.now()}`
    };

    const updatedMenu = [itemToSave, ...menuItems];
    
    setMenuItems(updatedMenu);
    localStorage.setItem('global_menu_items', JSON.stringify(updatedMenu));

    // Reset form
    setNewItem({ name: '', price: '', category: 'Food', image: null });
  };

  const handleDelete = (id) => {
    if (window.confirm("Remove this item from the menu?")) {
      const updatedMenu = menuItems.filter(item => item.id !== id);
      setMenuItems(updatedMenu);
      localStorage.setItem('global_menu_items', JSON.stringify(updatedMenu));
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Menu & Item Setup</h1>
        <p className="text-sm text-slate-500 mt-1">Add F&B items, spa services, or mini-bar goods to the terminal.</p>
      </div>

      {/* FORM CARD */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Item Name</label>
            <input 
              type="text" 
              value={newItem.name}
              onChange={(e) => setNewItem({...newItem, name: e.target.value})}
              placeholder="e.g. Masala Dosa"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Price (₹)</label>
            <input 
              type="number" 
              value={newItem.price}
              onChange={(e) => setNewItem({...newItem, price: e.target.value})}
              placeholder="e.g. 250"
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Category</label>
            <select 
              value={newItem.category}
              onChange={(e) => setNewItem({...newItem, category: e.target.value})}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:ring-[#000082] bg-white"
            >
              <option value="Food">Food</option>
              <option value="Beverage">Beverage</option>
              <option value="Mini-Bar">Mini-Bar</option>
              <option value="Spa & Services">Spa & Services</option>
            </select>
          </div>
          
          {/* NEW IMAGE UPLOAD UI */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Item Image</label>
            <div className="flex items-center gap-4">
              {/* Image Preview Box */}
              {newItem.image ? (
                <img src={newItem.image} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shadow-sm" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                  <ImagePlus className="w-5 h-5" />
                </div>
              )}
              {/* File Input */}
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#000082]/10 file:text-[#000082] hover:file:bg-[#000082]/20 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button 
            onClick={handleSaveItem}
            className="flex items-center px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors"
          >
            <Save className="w-4 h-4 mr-2" /> Save to Menu
          </button>
        </div>
      </div>

      {/* ACTIVE MENU ITEMS TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-700 text-sm">Active Menu Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Item</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Category</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase">Price</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {menuItems.length > 0 ? (
                menuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200 mr-3" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center mr-3 text-slate-400">
                            <UtensilsCrossed className="w-4 h-4" />
                          </div>
                        )}
                        <span className="font-bold text-slate-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{item.category}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">₹{Number(item.price).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(item.id)} className="text-rose-500 hover:text-rose-700 p-2 rounded-full hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                    No items on the menu yet. Upload your first dish!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
