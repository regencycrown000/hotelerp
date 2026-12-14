export const housekeepingMockData = {
  summary: {
    total: 45,
    clean: 12,
    dirty: 18,
    cleaning: 5,
    inspected: 8,
    outOfOrder: 2
  },
  staff: [
    { id: 'S1', name: 'Maria Garcia' },
    { id: 'S2', name: 'James Wilson' },
    { id: 'S3', name: 'Linda Chen' }
  ],
  rooms: [
    { id: '101', number: '101', type: 'Premium Shared Room', status: 'Inspected', assignee: null, priority: 'Normal', notes: '' },
    { id: '102', number: '102', type: 'Premium Shared Room', status: 'Dirty', assignee: 'Maria Garcia', priority: 'High', notes: 'Late checkout, needs rush.' },
    { id: '201', number: '201', type: 'Deluxe King', status: 'Cleaning', assignee: 'James Wilson', priority: 'Normal', notes: '' },
    { id: '202', number: '202', type: 'Deluxe King', status: 'Dirty', assignee: null, priority: 'Normal', notes: '' },
    { id: '301', number: '301', type: 'Executive Suite', status: 'Out of Order', assignee: 'Maintenance', priority: 'High', notes: 'AC repair in progress.' },
    { id: '302', number: '302', type: 'Executive Suite', status: 'Clean', assignee: 'Linda Chen', priority: 'Normal', notes: 'Ready for inspection.' },
  ],
  tasks: [
    { id: 'T-101', room: '204', issue: 'Leaky faucet', reportedBy: 'Maria Garcia', status: 'Pending', time: '09:30 AM' },
    { id: 'T-102', room: '301', issue: 'AC repair', reportedBy: 'Front Desk', status: 'In Progress', time: '08:15 AM' },
  ],
  statusColors: {
    'Clean': 'bg-emerald-100 text-emerald-800',
    'Dirty': 'bg-orange-100 text-orange-800',
    'Cleaning': 'bg-amber-100 text-amber-800',
    'Inspected': 'bg-teal-100 text-teal-800',
    'Out of Order': 'bg-red-100 text-red-800'
  }
};
