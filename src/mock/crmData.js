export const crmMockData = {
  kpis: {
    totalMembers: 1245,
    activeCampaigns: 3,
    emailOpenRate: '28.4%',
    upcomingBirthdays: 12
  },
  segments: [
    { id: 'SEG-01', name: 'Platinum Loyalty Members', count: 145, criteria: 'Tier = Platinum', lastUpdated: '2026-08-15' },
    { id: 'SEG-02', name: 'Corporate Travelers', count: 430, criteria: 'Rate Code = CORP', lastUpdated: '2026-08-10' },
    { id: 'SEG-03', name: 'Summer Family Vacation', count: 210, criteria: 'Pax > 2, Dates: Jun-Aug', lastUpdated: '2026-08-01' },
    { id: 'SEG-04', name: 'Local Staycation', count: 85, criteria: 'Zip Code within 50 miles', lastUpdated: '2026-07-28' },
  ],
  campaigns: [
    { id: 'CMP-101', name: 'Autumn Escapes Promo', type: 'Email', segment: 'Past Guests (12 months)', status: 'Active', sent: 1200, clicked: 340 },
    { id: 'CMP-102', name: 'Platinum Spa Upgrade', type: 'SMS', segment: 'Platinum Loyalty Members', status: 'Scheduled', sent: 0, clicked: 0 },
    { id: 'CMP-103', name: 'Corporate Re-engagement', type: 'Email', segment: 'Corporate Travelers', status: 'Completed', sent: 430, clicked: 112 },
  ],
  feedback: [
    { id: 1, guest: 'Michael Lee', rating: 5, comment: 'Excellent front desk service during late check-in.', date: '2026-08-17' },
    { id: 2, guest: 'Emma Thomas', rating: 4, comment: 'Room was great, but the Wi-Fi was a bit slow in the evening.', date: '2026-08-16' },
  ]
};
