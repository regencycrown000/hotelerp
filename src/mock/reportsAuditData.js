export const reportsAuditMockData = {
  // Reports Data
  reportCategories: [
    { id: 'RPT-01', name: 'Daily Revenue Report', desc: 'Breakdown of Room, F&B, and POS revenue.', type: 'Financial' },
    { id: 'RPT-02', name: 'Occupancy & Forecast', desc: 'Past occupancy and 14-day future forecast.', type: 'Operational' },
    { id: 'RPT-03', name: 'Tax Ledger', desc: 'Detailed tax collection for local authorities.', type: 'Financial' },
    { id: 'RPT-04', name: 'In-House Guest List', desc: 'Current guests for emergency or front desk use.', type: 'Operational' },
    { id: 'RPT-05', name: 'Housekeeping Productivity', desc: 'Rooms cleaned per staff member.', type: 'Staff' },
    { id: 'RPT-06', name: 'Payment Method Summary', desc: 'Reconciliation of Cash, CC, and Direct Billing.', type: 'Financial' },
  ],
  
  // Night Audit Data (Current Business Date: Aug 18, 2026)
  auditStatus: {
    businessDate: '2026-08-18',
    nextBusinessDate: '2026-08-19',
    lastAuditor: 'System Admin',
    lastAuditTime: '2026-08-18 02:15 AM',
    isReadyToClose: false, // Prevents closing if there are pending departures
  },
  auditChecklist: [
    { id: 1, task: 'Verify all pending Check-Outs are processed', status: 'Pending', critical: true },
    { id: 2, task: 'Post recurring Room Charges & Taxes', status: 'Pending', critical: true },
    { id: 3, task: 'Reconcile POS & Cash Drawer', status: 'Completed', critical: false },
    { id: 4, task: 'Identify No-Shows and process fees', status: 'Completed', critical: true },
    { id: 5, task: 'Generate Preliminary End of Day Reports', status: 'Pending', critical: false },
  ]
};
