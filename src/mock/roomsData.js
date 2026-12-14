export const roomsMockData = {
  roomTypes: [
    { 
      id: 'RT-01', 
      name: 'Deluxe King', 
      basePrice: 250, 
      capacity: 2, 
      count: 15,
      description: 'Spacious suite with king bed and city views.',
      amenities: ['King Bed', 'Mini Bar', 'Ocean View'] 
    },
    { 
      id: 'RT-02', 
      name: 'Premium Shared Room', 
      basePrice: 120, 
      capacity: 2, 
      count: 8,
      description: 'A modern, bright, and relaxing aesthetic designed for comfort in a compact shared footprint.',
      amenities: ['Twin Beds', 'Concealed Wardrobe', 'Premium Display Area', 'Workspace'] 
    },
    { 
      id: 'RT-03', 
      name: 'Executive Suite', 
      basePrice: 450, 
      capacity: 4, 
      count: 5,
      description: 'Top floor suite with separate living area.',
      amenities: ['King Bed', 'Living Room', 'Balcony', 'Kitchenette'] 
    }
  ],
  rooms: [
    { id: '101', number: '101', type: 'Premium Shared Room', floor: 1, status: 'Available', housekeeping: 'Clean' },
    { id: '102', number: '102', type: 'Premium Shared Room', floor: 1, status: 'Occupied', housekeeping: 'Dirty' },
    { id: '201', number: '201', type: 'Deluxe King', floor: 2, status: 'Reserved', housekeeping: 'Clean' },
    { id: '202', number: '202', type: 'Deluxe King', floor: 2, status: 'Occupied', housekeeping: 'Cleaning' },
    { id: '301', number: '301', type: 'Executive Suite', floor: 3, status: 'Out of Order', housekeeping: 'Maintenance' },
    { id: '302', number: '302', type: 'Executive Suite', floor: 3, status: 'Available', housekeeping: 'Inspected' },
  ],
  statusColors: {
    'Available': 'bg-green-100 text-green-800 border-green-200',
    'Occupied': 'bg-blue-100 text-blue-800 border-blue-200',
    'Reserved': 'bg-purple-100 text-purple-800 border-purple-200',
    'Out of Order': 'bg-red-100 text-red-800 border-red-200',
    'Clean': 'bg-emerald-100 text-emerald-800',
    'Dirty': 'bg-orange-100 text-orange-800',
    'Cleaning': 'bg-amber-100 text-amber-800',
    'Inspected': 'bg-teal-100 text-teal-800',
    'Maintenance': 'bg-rose-100 text-rose-800'
  }
};
