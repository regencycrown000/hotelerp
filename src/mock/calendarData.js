export const calendarMockData = {
  // Anchoring around August 2026 for the view
  viewStart: '2026-08-18',
  daysToShow: 7,
  dates: [
    { date: '2026-08-18', day: 'Tue', dayNum: '18', isToday: true },
    { date: '2026-08-19', day: 'Wed', dayNum: '19', isToday: false },
    { date: '2026-08-20', day: 'Thu', dayNum: '20', isToday: false },
    { date: '2026-08-21', day: 'Fri', dayNum: '21', isToday: false },
    { date: '2026-08-22', day: 'Sat', dayNum: '22', isToday: false },
    { date: '2026-08-23', day: 'Sun', dayNum: '23', isToday: false },
    { date: '2026-08-24', day: 'Mon', dayNum: '24', isToday: false },
  ],
  roomRows: [
    {
      type: 'Premium Shared Room',
      rooms: [
        { id: '101', number: '101' },
        { id: '102', number: '102' },
      ]
    },
    {
      type: 'Deluxe King',
      rooms: [
        { id: '201', number: '201' },
        { id: '202', number: '202' },
      ]
    },
    {
      type: 'Executive Suite',
      rooms: [
        { id: '301', number: '301' },
      ]
    }
  ],
  bookings: [
    // startIndex = 0-indexed position on the 7-day view. duration = days spanned.
    { id: 'RES-1044', roomId: '101', guest: 'Michael Lee', status: 'Checked-In', startIndex: 0, duration: 2, color: 'bg-brand-500 border-brand-600' },
    { id: 'RES-1042', roomId: '201', guest: 'John Smith', status: 'Confirmed', startIndex: 2, duration: 5, color: 'bg-blue-500 border-blue-600' },
    { id: 'RES-1043', roomId: '301', guest: 'Sarah Ahmed', status: 'Pending', startIndex: 3, duration: 2, color: 'bg-amber-500 border-amber-600' },
  ]
};
