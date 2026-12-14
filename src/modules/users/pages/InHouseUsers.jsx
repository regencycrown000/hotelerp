import { useState } from 'react';
import { ShieldCheck, Wifi, CheckSquare, Square, Save } from 'lucide-react';
import { PRIVILEGE_MODULES as MODULES, isAdminUser, usePms } from '../../../store/pmsStore';

const isAdminRole = (u) => /admin|super|owner/i.test(u?.role || '') || (Array.isArray(u?.propertyIds) && u.propertyIds.includes('*'));


export default function InHouseUsers() {
  const [users, setUsers] = usePms('users');
  const [selectedId, setSelectedId] = useState(users[0]?.id || '');
  const activeUser = users.find((u) => u.id === selectedId) || users[0] || null;
  const [savedMsg, setSavedMsg] = useState('');

  const privileges = activeUser?.privileges || {};

  const isAdmin = isAdminRole(activeUser);
  const canEdit = isAdminUser(); // only admins may change privileges, so staff can't unlock themselves

  // A module is allowed unless switched off here. Admins always have every module.
  const togglePriv = (mod) => {
    if (!activeUser || isAdmin || !canEdit) return;
    const nextPrivs = { ...privileges, [mod]: privileges[mod] === false };
    setUsers((prev) => prev.map((u) => (u.id === activeUser.id ? { ...u, privileges: nextPrivs } : u)));
    setSavedMsg(`Updated privileges for ${activeUser.name}`);
    setTimeout(() => setSavedMsg(''), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">In-House Users & Privileges</h1>
          <p className="text-sm text-slate-500 mt-1">Configure per-user module access privileges and monitor active staff.</p>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">{savedMsg}</span>}
          <div className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-bold flex items-center shadow-sm">
            <Wifi className="w-4 h-4 mr-2" /> {users.filter((u) => u.status === 'Active').length} Active Users
          </div>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
          No users provisioned yet. Add staff on the Users & Roles page.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-600 uppercase">Select Staff User</div>
            <div className="divide-y divide-slate-100">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setSelectedId(u.id)}
                  className={`w-full text-left p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                    activeUser?.id === u.id ? 'bg-indigo-50/70 border-l-4 border-l-[#000082]' : ''
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.role} · {u.email}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{u.status}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#000082]" />
                <span className="text-xs font-bold text-slate-700 uppercase">Module Privileges · {activeUser?.name}</span>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1"><Save className="w-3.5 h-3.5" /> Auto-saved</span>
            </div>
            <p className="px-6 pt-4 text-xs text-slate-500">
              {!canEdit
                ? 'Only admins can change privileges.'
                : isAdmin
                ? 'Admins always have access to every module.'
                : 'Switched-off modules are hidden from this user\'s menu and blocked if opened directly. The user signs in with the same email as here.'}
            </p>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MODULES.map((mod) => {
                const enabled = isAdmin || privileges[mod] !== false;
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => togglePriv(mod)}
                    disabled={isAdmin || !canEdit}
                    className={`flex items-center justify-between p-3 rounded-lg border text-sm font-medium transition-colors ${
                      enabled ? 'border-emerald-200 bg-emerald-50/40 text-slate-900' : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span>{mod}</span>
                    {enabled ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
