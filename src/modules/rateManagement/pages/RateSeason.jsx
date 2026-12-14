import { useState } from 'react';
import { Edit, Trash2, Info, ChevronDown, X } from 'lucide-react';
import { logRateChange, newId, usePms } from '../../../store/pmsStore';

export default function RateSeason() {
  const [seasons, setSeasons] = usePms('seasons');
  const [isCreateOpen, setIsCreateOpen] = useState(true);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null); // { id, name }

  const nameTaken = (value, exceptId) => seasons.some((s) => s.name.toLowerCase() === value.toLowerCase() && s.id !== exceptId);

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return alert('Enter a season name.');
    if (nameTaken(trimmed)) return alert(`A season called "${trimmed}" already exists.`);
    setSeasons([...seasons, { id: newId('SN'), name: trimmed, status: 'Active', createdAt: new Date().toISOString() }]);
    logRateChange('Season created', trimmed);
    setName('');
  };

  const handleUpdate = () => {
    const trimmed = editing.name.trim();
    if (!trimmed) return alert('Enter a season name.');
    if (nameTaken(trimmed, editing.id)) return alert(`A season called "${trimmed}" already exists.`);
    setSeasons(seasons.map((s) => (s.id === editing.id ? { ...s, name: trimmed } : s)));
    logRateChange('Season renamed', trimmed);
    setEditing(null);
  };

  const handleDelete = (season) => {
    if (!window.confirm(`Delete season "${season.name}"?`)) return;
    setSeasons(seasons.filter((s) => s.id !== season.id));
    logRateChange('Season deleted', season.name);
  };

  const toggleStatus = (season) =>
    setSeasons(seasons.map((s) => (s.id === season.id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s)));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Rate Season</h1>
        <p className="text-sm text-slate-500 mt-1">Define seasons to apply bulk rate updates from the Rates page.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <button onClick={() => setIsCreateOpen(!isCreateOpen)} className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Create Season</span>
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isCreateOpen ? 'rotate-180' : ''}`} />
        </button>
        {isCreateOpen && (
          <form onSubmit={handleSave} className="p-6 border-t border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="season-name" className="block text-sm font-medium text-slate-700 mb-1">Season Name *</label>
              <input id="season-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm" placeholder="e.g., Summer Peak" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="px-4 py-2 bg-pink-600 text-white rounded-md text-sm font-bold hover:bg-pink-700">Save Season</button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Added Seasons</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-white">
              <tr className="text-xs font-bold text-slate-700">
                <th className="px-6 py-3 text-left">SR No</th>
                <th className="px-6 py-3 text-left">Season Name</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Update</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {seasons.length === 0 && <tr><td colSpan="5" className="px-6 py-10 text-center text-sm text-slate-500">No seasons yet.</td></tr>}
              {seasons.map((season, index) => (
                <tr key={season.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm text-slate-600">{index + 1}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{season.name}</td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => toggleStatus(season)} title="Click to toggle" className={`px-2.5 py-0.5 rounded text-xs font-bold border ${season.status === 'Active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                      {season.status}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => setEditing({ id: season.id, name: season.name })} className="inline-flex items-center px-3 py-1 bg-teal-500 text-white rounded text-xs font-bold hover:bg-teal-600">
                      <Edit className="w-3.5 h-3.5 mr-1" /> Update
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(season)} className="inline-flex items-center px-3 py-1 bg-red-500 text-white rounded text-xs font-bold hover:bg-red-600">
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-blue-50 border border-blue-100 p-4 m-4 rounded-lg flex items-start">
          <Info className="w-5 h-5 text-blue-500 mr-3 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-bold mb-1">After creating a season, set its rates on the Rates page.</p>
            <p className="opacity-90">Rates → Update Season Rates → select the season → select the date range → save.</p>
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Update Season</h3>
              <button onClick={() => setEditing(null)} aria-label="Close"><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="p-4 space-y-4">
              <input aria-label="Season name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
              <button onClick={handleUpdate} className="w-full py-2 bg-teal-500 text-white rounded text-sm font-bold hover:bg-teal-600">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
