export const usersRolesMockData = {
  roles: [
    { id: 'R1', name: 'Super Admin', usersCount: 2, description: 'Full system access.' },
    { id: 'R2', name: 'General Manager', usersCount: 1, description: 'Access to all operational and financial reports.' },
    { id: 'R3', name: 'Front Desk Agent', usersCount: 6, description: 'Manage reservations, check-in, and check-out.' },
    { id: 'R4', name: 'Housekeeping', usersCount: 8, description: 'View room status and update cleaning progress.' },
  ],
  users: [
    { id: 'U101', name: 'System Admin', email: 'admin@luxepms.com', role: 'Super Admin', status: 'Active', lastLogin: '2026-08-18 08:30 AM' },
    { id: 'U102', name: 'Jane Doe', email: 'jane.manager@luxepms.com', role: 'General Manager', status: 'Active', lastLogin: '2026-08-18 09:15 AM' },
    { id: 'U103', name: 'Alex Johnson', email: 'alex.fd@luxepms.com', role: 'Front Desk Agent', status: 'Active', lastLogin: '2026-08-18 06:45 AM' },
    { id: 'U104', name: 'Maria Garcia', email: 'maria.hk@luxepms.com', role: 'Housekeeping', status: 'Inactive', lastLogin: '2026-08-10 03:00 PM' },
  ],
  modules: [
    'Dashboard', 'Reservations', 'Front Desk', 'Guests', 'Rooms', 'Housekeeping', 'Financials', 'Reports', 'System Settings'
  ],
  // Matrix representing if a role has View(V), Create(C), Edit(E), Delete(D) permissions
  permissionsMatrix: {
    'Front Desk Agent': {
      'Dashboard': ['V'],
      'Reservations': ['V', 'C', 'E'],
      'Front Desk': ['V', 'C', 'E'],
      'Guests': ['V', 'C', 'E'],
      'Rooms': ['V'],
      'Housekeeping': ['V'],
      'Financials': ['V', 'C'], // Can view and post charges, but not edit/delete past ledgers
      'Reports': [],
      'System Settings': []
    }
  }
};
