export const settingsActivityMockData = {
  settings: {
    property: {
      name: 'Luxe Hotel & Spa',
      email: 'contact@luxepms.com',
      phone: '+1 (555) 123-4567',
      address: '123 Luxury Way, Metropolis, NY 10001',
    },
    financial: {
      currency: 'USD ($)',
      taxRate: 10.00,
      cityTax: 2.50,
    },
    system: {
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12-hour',
    }
  },
  activityLogs: [
    { id: 'LOG-901', date: '2026-08-18 10:45 AM', user: 'System Admin', module: 'Settings', action: 'Updated Tax Rate', entity: 'System Configuration', ip: '192.168.1.1' },
    { id: 'LOG-902', date: '2026-08-18 10:15 AM', user: 'Jane Doe', module: 'Payments', action: 'Processed Payment', entity: 'BK-1045', ip: '192.168.1.45' },
    { id: 'LOG-903', date: '2026-08-18 09:30 AM', user: 'Alex Johnson', module: 'Reservations', action: 'Created Reservation', entity: 'RES-1048', ip: '192.168.1.22' },
    { id: 'LOG-904', date: '2026-08-18 08:00 AM', user: 'Maria Garcia', module: 'Housekeeping', action: 'Marked Room Clean', entity: 'Room 302', ip: '10.0.0.15' },
    { id: 'LOG-905', date: '2026-08-17 11:30 PM', user: 'System', module: 'Night Audit', action: 'Completed Night Audit', entity: 'Business Date: 2026-08-17', ip: 'localhost' },
  ]
};
