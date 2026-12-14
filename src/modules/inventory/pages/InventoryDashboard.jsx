import { useState, useEffect } from 'react';
import { Search, Filter, Plus, AlertTriangle, Package, RefreshCw } from 'lucide-react';

export default function InventoryDashboard() {
  // --- DEFAULT DATA ---
  const defaultInventory = [
    { id: 'INV-1', name: 'Craft Beer', sku: 'SKU-101', category: 'Beverage', stock: 145, unit: 'Bottles', minLevel: 50 },
    { id: 'INV-2', name: 'Sparkling Water', sku: 'SKU-102', category: 'Beverage', stock: 20, unit: 'Bottles', minLevel: 48 },
    { id: 'INV-3', name: 'Mini-Bar Snack Pack', sku: 'SKU-201', category: 'Mini-Bar', stock: 85, unit: 'Packs', minLevel: 30 },
    { id: 'INV-4', name: 'King Size Sheets', sku: 'SKU-301', category: 'Linens', stock: 12, unit: 'Sets', minLevel: 20 },
    { id: 'INV-5', name: 'Premium Soap', sku: 'SKU-401', category: 'Toiletries', stock: 450, unit: 'Bars', minLevel: 100 }
  ];

  // --- STATE ---
  const [inventory, setInventory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newStock, setNewStock] = useState('');

  // --- LIFECYCLE ---
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedInventory = JSON.parse(localStorage.getItem('global_inventory'));
    if (savedInventory && savedInventory.length > 0) {
      setInventory(savedInventory);
    } else {
      setInventory(defaultInventory);
      localStorage.setItem('global_inventory', JSON.stringify(defaultInventory));
    }
  };

  // --- FORCE RESET ---
  const handleForceReset = () => {
    if(window.confirm("Reset inventory back to default values?")) {
      localStorage.removeItem('global_inventory');
      loadData();
    }
  };

  // --- CALCULATIONS ---
  const lowStockItems = inventory.filter(item => item.stock < item.minLevel);
  const lowStockCount = lowStockItems.length;

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- ACTIONS ---
  const handleOpenAdjust = (item) => {
    setSelectedItem(item);
    setNewStock(item.stock);
    setShowAdjustModal(true);
  };

  const handleSaveStock = () => {
    if (!selectedItem) return;

    const updatedInventory = inventory.map(item => 
      item.id === selectedItem.id ? { ...item, stock: Number(newStock) } : item
    );

    setInventory(updatedInventory);
    localStorage.setItem('global_inventory', JSON.stringify(updatedInventory));
    setShowAdjustModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          {/* If you see "(Live)" you know the file updated successfully! */}
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inventory Management (Live)</h1>
          <p className="text-sm text-slate-500 mt-1">Track physical stock for F&B, supplies, and amenities.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleForceReset} className="flex items-center px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-sm font-bold shadow-sm hover:bg-rose-100 transition-colors">
            <RefreshCw className="w-4 h-4 mr-2" /> Reset Data
          </button>
          <button className="flex items-center px-4 py-2 bg-[#1a1a2e] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-[#111122] transition-colors">
            <Plus className="w-4 h-4 mr-2" /> Receive Stock
          </button>
        </div>
      </div>

      {/* Dynamic Alert Banner */}
      {lowStockCount > 0 && (
        <div className="bg-rose-50 border border-rose-100 p-4 rounded-lg flex items-start">
          <AlertTriangle className="w-5 h-5 text-rose-500 mt-0.5 mr-3 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-rose-700">Action Required: Low Stock</h4>
            <p className="text-sm text-rose-600 mt-1">
              There are {lowStockCount} items running below their minimum required levels. Reordering is recommended.
            </p>
          </div>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by SKU or Item Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">SKU / Item</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Current Stock</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Min Level</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredInventory.map((item) => {
                const isLowStock = item.stock < item.minLevel;
                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Package className="w-4 h-4 text-slate-300 mr-3" />
                        <div>
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500 font-medium">{item.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{item.category}</td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900">{item.stock}</span> <span className="text-slate-500 text-xs">{item.unit}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {item.minLevel} {item.unit}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                        isLowStock ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      }`}>
                        {isLowStock ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleOpenAdjust(item)} className="text-[#000082] font-bold text-xs hover:underline bg-[#000082]/10 px-3 py-1.5 rounded">
                        Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {showAdjustModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Adjust Stock Level</h3>
              <p className="text-xs text-slate-500 mt-1">{selectedItem.name} ({selectedItem.sku})</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Quantity ({selectedItem.unit})</label>
                <input 
                  type="number" 
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#000082]"
                />
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setShowAdjustModal(false)} className="flex-1 py-2 bg-slate-100 text-slate-700 rounded text-sm font-bold hover:bg-slate-200">
                  Cancel
                </button>
                <button onClick={handleSaveStock} className="flex-1 py-2 bg-[#1a1a2e] text-white rounded text-sm font-bold hover:bg-[#111122]">
                  Save Stock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
