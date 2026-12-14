export const posInventoryMockData = {
  posCategories: ['All', 'Food', 'Beverage', 'Mini-Bar', 'Services'],
  posItems: [
    { id: 'ITM-01', name: 'Club Sandwich', category: 'Food', price: 18.00, image: '🥪' },
    { id: 'ITM-02', name: 'Caesar Salad', category: 'Food', price: 14.00, image: '🥗' },
    { id: 'ITM-03', name: 'Craft Beer', category: 'Beverage', price: 8.00, image: '🍺' },
    { id: 'ITM-04', name: 'Sparkling Water', category: 'Beverage', price: 5.00, image: '💧' },
    { id: 'ITM-05', name: 'Mini-Bar Snack Pack', category: 'Mini-Bar', price: 12.00, image: '🍫' },
    { id: 'ITM-06', name: 'Spa Massage (60m)', category: 'Services', price: 120.00, image: '💆' },
  ],
  inventory: [
    { id: 'SKU-101', item: 'Craft Beer', category: 'Beverage', stock: 145, minLevel: 50, unit: 'Bottles', status: 'In Stock' },
    { id: 'SKU-102', item: 'Sparkling Water', category: 'Beverage', stock: 20, minLevel: 48, unit: 'Bottles', status: 'Low Stock' },
    { id: 'SKU-201', item: 'Mini-Bar Snack Pack', category: 'Mini-Bar', stock: 85, minLevel: 30, unit: 'Packs', status: 'In Stock' },
    { id: 'SKU-301', item: 'King Size Sheets', category: 'Linens', stock: 12, minLevel: 20, unit: 'Sets', status: 'Low Stock' },
    { id: 'SKU-401', item: 'Premium Soap', category: 'Toiletries', stock: 450, minLevel: 100, unit: 'Bars', status: 'In Stock' },
  ],
  inventoryStatusColors: {
    'In Stock': 'bg-green-100 text-green-800',
    'Low Stock': 'bg-red-100 text-red-800',
    'Out of Stock': 'bg-slate-100 text-slate-800'
  }
};
