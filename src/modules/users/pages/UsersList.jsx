import { useState, useEffect } from 'react';
import { Search, Plus, UserPlus, Shield, Mail, Building2, Edit2, X, Save } from 'lucide-react';
import { newId, SKYLINE_ID, usePms } from '../../../store/pmsStore';
import { useAuthStore } from '../../../store/authStore';

export default function UsersList() {
  const [users, setUsers] = usePms('users');
  const [properties] = usePms('properties');
  const authUser = useAuthStore((s) => s.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Front Desk Agent',
    department: 'Front Office',
    status: 'Active',
    propertyIds: [SKYLINE_ID],
  });

  // Seed current logged-in admin into pms_users if empty.
  useEffect(() => {
    if (users.length === 0 && authUser?.email) {
      setUsers([
        {
          id: `USR-${authUser.id || 1}`,
          name: authUser.name || 'System Admin',
          email: authUser.email,
          role: authUser.role || 'Administrator',
          department: 'Management',
          status: 'Active',
          propertyIds: ['*'],
          lastLogin: 'Current session',
        },
      ]);
    }
  }, [users.length, authUser, setUsers]);

  const togglePropertyAccess = (target, propId) => {
    const current = Array.isArray(target.propertyIds) ? target.propertyIds : [];
    if (propId === '*') {
      return { ...target, propertyIds: current.includes('*') ? [] : ['*'] };
    }
    const withoutStar = current.filter((id) => id !== '*');
    const next = withoutStar.includes(propId)
      ? withoutStar.filter((id) => id !== propId)
      : [...withoutStar, propId];
    return { ...target, propertyIds: next };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdmin = /admin|super/i.test(formData.role);
    const newUser = {
      id: newId('USR'),
      ...formData,
      propertyIds: isAdmin ? ['*'] : (formData.propertyIds.length ? formData.propertyIds : [SKYLINE_ID]),
      lastLogin: 'Never',
    };
    setUsers((prev) => [newUser, ...prev]);
    setFormData({
      name: '',
      email: '',
      role: 'Front Desk Agent',
      department: 'Front Office',
      status: 'Active',
      propertyIds: [SKYLINE_ID],
    });
    setShowAddForm(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    const isAdmin = /admin|super/i.test(editingUser.role);
    const updated = {
      ...editingUser,
      propertyIds: isAdmin ? ['*'] : editingUser.propertyIds,
    };
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    setEditingUser(null);
  };

  const formatPropertyAccess = (u) => {
    if (/admin|super/i.test(u.role) || u.propertyIds?.includes('*')) {
      return 'All Hotels (Admin)';
    }
    const names = (u.propertyIds || [])
      .map((id) => properties.find((p) => p.id === id)?.name || id)
      .filter(Boolean);
    return names.length ? names.join(', ') : 'None assigned';
  };

  const filteredUsers = users.filter((u) =>
    (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.role || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Staff & Users</h1>
          <p className="text-sm text-slate-500 mt-1">Manage employee accounts, roles, and per-hotel access permissions.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center px-5 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showAddForm ? 'Cancel Creation' : <><UserPlus className="w-4 h-4 mr-2" /> Provision New User</>}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Account Details</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="e.g. John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="john@hotel.com" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">System Role</label>
                <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white">
                  <option>Administrator</option>
                  <option>Front Desk Agent</option>
                  <option>Housekeeping Manager</option>
                  <option>F&B Manager</option>
                  <option>Accountant</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <select value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white">
                  <option>Management</option>
                  <option>Front Office</option>
                  <option>Housekeeping</option>
                  <option>Dining</option>
                  <option>Finance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Hotel Access</label>
              {/admin|super/i.test(formData.role) ? (
                <p className="text-xs text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg inline-block font-medium">
                  Administrators automatically have access to all hotels.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {properties.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg text-sm cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={formData.propertyIds.includes(p.id)}
                        onChange={() => setFormData((prev) => togglePropertyAccess(prev, p.id))}
                      />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="flex items-center px-6 py-2 bg-emerald-600 text-white rounded text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm">
                <Plus className="w-4 h-4 mr-2" /> Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-16 text-center text-slate-500 text-sm">No users found matching your search.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Role & Department</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Hotel Access</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold mr-3">
                          {(user.name || 'U').charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{user.name}</div>
                          <div className="text-xs text-slate-500 flex items-center mt-0.5">
                            <Mail className="w-3 h-3 mr-1" /> {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-700 flex items-center">
                        {/admin|super/i.test(user.role) && <Shield className="w-3.5 h-3.5 text-[#000082] mr-1.5" />}
                        {user.role}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{user.department}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{formatPropertyAccess(user)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        user.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setEditingUser({ ...user, propertyIds: user.propertyIds || [SKYLINE_ID] })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-600 hover:text-[#000082] hover:bg-slate-100 rounded transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit Access
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Edit User & Hotel Access</h3>
              <button onClick={() => setEditingUser(null)} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
                  <select value={editingUser.role} onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                    <option>Administrator</option>
                    <option>Front Desk Agent</option>
                    <option>Housekeeping Manager</option>
                    <option>F&B Manager</option>
                    <option>Accountant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select value={editingUser.status} onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">Hotel Access</label>
                {/admin|super/i.test(editingUser.role) ? (
                  <p className="text-xs text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg">Administrators see all hotels.</p>
                ) : (
                  <div className="space-y-2">
                    {properties.map((p) => (
                      <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(editingUser.propertyIds || []).includes(p.id)}
                          onChange={() => setEditingUser((prev) => togglePropertyAccess(prev, p.id))}
                        />
                        <span>{p.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-600">Cancel</button>
                <button type="submit" className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-xs font-bold"><Save className="w-3.5 h-3.5 mr-1.5" /> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
