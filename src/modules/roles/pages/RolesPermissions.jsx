import { useState, useEffect } from 'react';
import { Loader2, Shield, Save, Check, X, ShieldAlert } from 'lucide-react';
import { userService } from '../../../services/userService';

export default function RolesPermissions() {
  const [roles, setRoles] = useState([]);
  const [activeRole, setActiveRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setIsLoading(true);
        const data = await userService.getRoles();
        setRoles(data);
        if (data.length > 0) setActiveRole(data[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const handleToggle = (moduleName) => {
    if (activeRole.name === 'Administrator') {
      alert("Administrator permissions cannot be modified. They require full system access.");
      return;
    }

    const updatedRole = {
      ...activeRole,
      permissions: {
        ...activeRole.permissions,
        [moduleName]: !activeRole.permissions[moduleName]
      }
    };

    setActiveRole(updatedRole);
    setRoles(roles.map(r => r.id === updatedRole.id ? updatedRole : r));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await userService.updateRolePermissions(activeRole);
      alert(`${activeRole.name} permissions updated securely!`);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-24 text-[#000082]"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Roles & Permissions</h1>
        <p className="text-sm text-slate-500 mt-1">Configure access levels and security policies for your staff.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
        
        {/* LEFT PANE: ROLES LIST */}
        <div className="md:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">System Roles</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => setActiveRole(role)}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  activeRole?.id === role.id 
                    ? 'bg-[#000082] border-[#000082] text-white shadow-md' 
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#000082]/30 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center font-bold mb-1">
                  <Shield className={`w-4 h-4 mr-2 ${activeRole?.id === role.id ? 'text-indigo-300' : 'text-slate-400'}`} />
                  {role.name}
                </div>
                <p className={`text-xs leading-relaxed ${activeRole?.id === role.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                  {role.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT PANE: PERMISSIONS MATRIX */}
        <div className="md:col-span-8 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          {activeRole ? (
            <>
              <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Editing: {activeRole.name}</h2>
                  {activeRole.name === 'Administrator' && (
                    <p className="text-xs font-bold text-amber-600 flex items-center mt-1">
                      <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Core system role. Permissions are locked.
                    </p>
                  )}
                </div>
                <button 
                  onClick={handleSave}
                  disabled={isSaving || activeRole.name === 'Administrator'}
                  className="flex items-center px-6 py-2 bg-emerald-600 text-white rounded text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                  Save Policies
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  {Object.entries(activeRole.permissions).map(([module, isGranted]) => (
                    <div key={module} className="flex items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                      <span className="text-sm font-bold text-slate-700">{module} Access</span>
                      
                      {/* Custom Toggle Switch */}
                      <button
                        onClick={() => handleToggle(module)}
                        disabled={activeRole.name === 'Administrator'}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                          isGranted ? 'bg-emerald-500' : 'bg-slate-300'
                        } ${activeRole.name === 'Administrator' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform flex items-center justify-center ${
                          isGranted ? 'translate-x-6' : 'translate-x-1'
                        }`}>
                          {isGranted ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-400" />}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Select a role to view or edit permissions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
