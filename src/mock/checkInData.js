export const checkInMockData = {
  todaysArrivals: [
    {
      id: 'RES-1044',
      guestName: 'Michael Lee',
      roomType: 'Premium Shared Room',
      assignedRoom: '101',
      checkIn: '2026-08-18',
      checkOut: '2026-08-20',
      guests: 1,
      balanceDue: 240.00,
      status: 'Ready',
      notes: 'Requested quiet room.'
    },
    {
      id: 'RES-1048',
      guestName: 'David Wilson',
      roomType: 'Executive Suite',
      assignedRoom: null, // Needs assignment during check-in
      checkIn: '2026-08-18',
      checkOut: '2026-08-21',
      guests: 2,
      balanceDue: 1350.00,
      status: 'Pending',
      notes: 'VIP Guest. Late arrival expected.'
    }
  ]
};
