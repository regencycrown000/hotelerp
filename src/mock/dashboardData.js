export const dashboardData = {
  kpis: {
    revenue: { value: '₹48,250', trend: '+12.5%', isPositive: true, subtitle: 'vs yesterday' },
    occupancy: { value: '78.4%', trend: '+4.2%', isPositive: true, subtitle: 'vs yesterday' },
    arrivals: { value: '24', trend: '14 Pending', isPositive: true, subtitle: 'Today' },
    departures: { value: '18', trend: '8 Cleared', isPositive: true, subtitle: 'Today' },
    inHouse: { value: '86', subtitle: 'Current' },
    availableRooms: { value: '32', subtitle: 'Ready to book' }
  },
  roomStatus: [
    { status: 'Available', count: 32, color: 'bg-green-500' },
    { status: 'Occupied', count: 48, color: 'bg-brand-600' },
    { status: 'Reserved', count: 12, color: 'bg-blue-500' },
    { status: 'Cleaning', count: 6, color: 'bg-amber-500' },
    { status: 'Dirty', count: 4, color: 'bg-orange-500' },
    { status: 'Out of Order', count: 2, color: 'bg-red-500' }
  ],
  arrivals: [
    { id: 1, name: 'John Smith', room: '204', nights: 2, time: '10:30 AM', status: 'Pending' },
    { id: 2, name: 'Sarah Ahmed', room: '305', nights: 4, time: '12:15 PM', status: 'Arrived' },
    { id: 3, name: 'Michael Lee', room: '118', nights: 1, time: '02:00 PM', status: 'Pending' }
  ],
  activity: [
    { id: 1, time: '10:42 AM', title: 'Reservation created', desc: 'John Smith — Room 204', type: 'reservation' },
    { id: 2, time: '10:25 AM', title: 'Payment received', desc: '₹8,500 — BK-1042', type: 'payment' },
    { id: 3, time: '09:58 AM', title: 'Guest checked in', desc: 'Sarah Ahmed — Room 305', type: 'checkin' },
    { id: 4, time: '09:40 AM', title: 'Room marked clean', desc: 'Room 118', type: 'housekeeping' }
  ]
};
