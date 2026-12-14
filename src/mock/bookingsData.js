export const bookingsMockData = {
  bookings: [
    { 
      id: 'BK-1042', 
      guestName: 'John Smith', 
      room: '201', 
      roomType: 'Deluxe King',
      checkIn: '2026-08-18', 
      checkOut: '2026-08-22', 
      status: 'In-House', 
      balanceDue: 0.00, 
      totalCharges: 1250.00 
    },
    { 
      id: 'BK-1044', 
      guestName: 'Michael Lee', 
      room: '101', 
      roomType: 'Premium Shared Room',
      checkIn: '2026-08-18', 
      checkOut: '2026-08-20', 
      status: 'In-House', 
      balanceDue: 120.00, 
      totalCharges: 240.00 
    },
    { 
      id: 'BK-1045', 
      guestName: 'Emma Thomas', 
      room: '202', 
      roomType: 'Deluxe King',
      checkIn: '2026-08-15', 
      checkOut: '2026-08-18', 
      status: 'Checked-Out', 
      balanceDue: 0.00, 
      totalCharges: 850.00 
    }
  ],
  folioCharges: [
    { id: 'CHG-01', date: '2026-08-18', description: 'Room Charge - Night 1', category: 'Room', amount: 250.00 },
    { id: 'CHG-02', date: '2026-08-18', description: 'Room Tax (10%)', category: 'Tax', amount: 25.00 },
    { id: 'CHG-03', date: '2026-08-18', description: 'Mini Bar - Water', category: 'F&B', amount: 8.00 },
  ],
  folioPayments: [
    { id: 'PAY-01', date: '2026-08-18', method: 'Visa ending in 4242', amount: 283.00, status: 'Successful' }
  ]
};
