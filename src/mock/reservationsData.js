export const reservationsMockData = {
  reservations: [
    {
      id: 'RES-1042',
      guestName: 'John Smith',
      roomType: 'Deluxe King',
      checkIn: '2026-08-20',
      checkOut: '2026-08-25',
      guests: 2,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      total: 1250.00,
      bookedOn: '2026-08-10'
    },
    {
      id: 'RES-1043',
      guestName: 'Sarah Ahmed',
      roomType: 'Executive Suite',
      checkIn: '2026-08-21',
      checkOut: '2026-08-23',
      guests: 2,
      status: 'Pending',
      paymentStatus: 'Unpaid',
      total: 900.00,
      bookedOn: '2026-08-15'
    },
    {
      id: 'RES-1044',
      guestName: 'Michael Lee',
      roomType: 'Premium Shared Room',
      checkIn: '2026-08-18',
      checkOut: '2026-08-20',
      guests: 1,
      status: 'Checked-In',
      paymentStatus: 'Partial',
      total: 240.00,
      bookedOn: '2026-08-01'
    },
    {
      id: 'RES-1045',
      guestName: 'Emma Thomas',
      roomType: 'Deluxe King',
      checkIn: '2026-09-05',
      checkOut: '2026-09-10',
      guests: 2,
      status: 'Cancelled',
      paymentStatus: 'Refunded',
      total: 1250.00,
      bookedOn: '2026-07-20'
    }
  ],
  statusColors: {
    'Confirmed': 'bg-blue-100 text-blue-800 border-blue-200',
    'Pending': 'bg-amber-100 text-amber-800 border-amber-200',
    'Checked-In': 'bg-brand-100 text-brand-800 border-brand-200',
    'Cancelled': 'bg-red-100 text-red-800 border-red-200',
    'Completed': 'bg-green-100 text-green-800 border-green-200'
  },
  paymentColors: {
    'Paid': 'bg-green-100 text-green-800',
    'Unpaid': 'bg-red-100 text-red-800',
    'Partial': 'bg-orange-100 text-orange-800',
    'Refunded': 'bg-slate-100 text-slate-800'
  }
};
