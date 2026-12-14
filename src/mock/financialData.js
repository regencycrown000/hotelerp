export const financialMockData = {
  payments: [
    { id: 'PAY-8041', date: '2026-08-18 10:15 AM', guest: 'Emma Thomas', folio: 'BK-1045', method: 'Credit Card (Visa)', amount: 45.00, status: 'Completed' },
    { id: 'PAY-8042', date: '2026-08-18 09:30 AM', guest: 'Michael Lee', folio: 'BK-1044', method: 'Credit Card (Amex)', amount: 240.00, status: 'Completed' },
    { id: 'PAY-8043', date: '2026-08-17 04:20 PM', guest: 'John Smith', folio: 'BK-1042', method: 'Cash', amount: 150.00, status: 'Completed' },
    { id: 'PAY-8044', date: '2026-08-17 02:10 PM', guest: 'Sarah Ahmed', folio: 'RES-1043', method: 'Credit Card (MC)', amount: 900.00, status: 'Refunded' },
  ],
  invoices: [
    { id: 'INV-2045', date: '2026-08-18', guest: 'Emma Thomas', folio: 'BK-1045', amount: 895.00, status: 'Paid' },
    { id: 'INV-2044', date: '2026-08-18', guest: 'Michael Lee', folio: 'BK-1044', amount: 240.00, status: 'Paid' },
    { id: 'INV-2043', date: '2026-08-16', guest: 'Robert Fox', folio: 'BK-1039', amount: 1100.00, status: 'Unpaid' },
    { id: 'INV-2042', date: '2026-08-15', guest: 'Corporate Account', folio: 'MULTI-08', amount: 4500.00, status: 'Overdue' },
  ],
  paymentStatusColors: {
    'Completed': 'bg-green-100 text-green-800',
    'Pending': 'bg-amber-100 text-amber-800',
    'Refunded': 'bg-slate-100 text-slate-800',
    'Failed': 'bg-red-100 text-red-800'
  },
  invoiceStatusColors: {
    'Paid': 'bg-green-100 text-green-800 border-green-200',
    'Unpaid': 'bg-amber-100 text-amber-800 border-amber-200',
    'Overdue': 'bg-red-100 text-red-800 border-red-200',
    'Void': 'bg-slate-100 text-slate-800 border-slate-200'
  }
};
