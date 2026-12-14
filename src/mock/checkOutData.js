export const checkOutMockData = {
  todaysDepartures: [
    {
      id: 'BK-1045',
      guestName: 'Emma Thomas',
      room: '202',
      roomType: 'Deluxe King',
      checkIn: '2026-08-15',
      checkOut: '2026-08-18',
      balanceDue: 45.00,
      totalCharges: 895.00,
      status: 'Pending Checkout',
      notes: 'Late checkout approved until 1:00 PM.'
    },
    {
      id: 'BK-1039',
      guestName: 'Robert Fox',
      room: '301',
      roomType: 'Executive Suite',
      checkIn: '2026-08-16',
      checkOut: '2026-08-18',
      balanceDue: 0.00,
      totalCharges: 1100.00,
      status: 'Ready',
      notes: ''
    }
  ],
  invoiceDetails: {
    folioNumber: 'INV-1045',
    date: '2026-08-18',
    charges: [
      { id: 1, desc: 'Room Rate (3 nights)', amount: 750.00 },
      { id: 2, desc: 'Room Tax (10%)', amount: 75.00 },
      { id: 3, desc: 'Mini Bar - Snacks', amount: 25.00 },
      { id: 4, desc: 'Restaurant Charge - Breakfast', amount: 45.00 },
    ],
    payments: [
      { id: 1, date: '2026-08-15', method: 'Visa ending in 4242', amount: 850.00 }
    ]
  }
};
