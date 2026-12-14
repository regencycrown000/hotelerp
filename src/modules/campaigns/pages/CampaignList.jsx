import { useNavigate } from 'react-router-dom';
import { Copy, Download, Edit, Mail, Plus, Trash2 } from 'lucide-react';
import { newId, useActiveProperty, usePms } from '../../../store/pmsStore';
import { downloadFile, newsletterHtml } from '../newsletter';

// Newsletters and campaigns for the selected hotel.
export default function CampaignList() {
  const navigate = useNavigate();
  const { property } = useActiveProperty();
  const [campaigns, setCampaigns] = usePms('campaigns');
  const list = [...campaigns].sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));

  const duplicate = (c) => setCampaigns((prev) => [{ ...c, id: newId('CMP'), title: `${c.title} (copy)`, status: 'Draft', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...prev]);
  const remove = (c) => { if (window.confirm(`Delete "${c.title}"?`)) setCampaigns((prev) => prev.filter((x) => x.id !== c.id)); };
  const markSent = (c) => setCampaigns((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: 'Sent', sentAt: new Date().toISOString() } : x)));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Campaigns & Newsletters</h1>
          <p className="text-sm text-slate-500 mt-1">Newsletters for {property?.name}.</p>
        </div>
        <button onClick={() => navigate('/campaigns/create')} className="flex items-center px-4 py-2 bg-[#000082] rounded-md text-sm font-bold text-white">
          <Plus className="w-4 h-4 mr-1.5" /> New newsletter
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="p-3 text-left">Newsletter</th>
              <th className="p-3 text-left">Audience</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Updated</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="font-bold text-slate-900">{c.title || '(untitled)'}</div>
                  <div className="text-xs text-slate-500">{c.subject || (c.blocks ? '' : c.type || '')}</div>
                </td>
                <td className="p-3 text-slate-600">{c.audience || c.targetAudience || '-'}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${c.status === 'Sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{c.status || 'Draft'}</span>
                </td>
                <td className="p-3 text-slate-500 text-xs">{String(c.updatedAt || c.createdAt || '').slice(0, 10) || '-'}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    {c.blocks && <button title="Edit" onClick={() => navigate(`/campaigns/create?id=${encodeURIComponent(c.id)}`)} className="p-1.5 rounded hover:bg-slate-100 text-blue-600"><Edit className="w-4 h-4" /></button>}
                    {c.blocks && <button title="Download HTML" onClick={() => downloadFile(`${(c.title || 'newsletter').replace(/[^\w-]+/g, '_')}.html`, newsletterHtml(c, property))} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Download className="w-4 h-4" /></button>}
                    {c.status !== 'Sent' && <button title="Mark as sent" onClick={() => markSent(c)} className="p-1.5 rounded hover:bg-slate-100 text-emerald-600"><Mail className="w-4 h-4" /></button>}
                    <button title="Duplicate" onClick={() => duplicate(c)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600"><Copy className="w-4 h-4" /></button>
                    <button title="Delete" onClick={() => remove(c)} className="p-1.5 rounded hover:bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={5} className="p-10 text-center text-slate-400">No newsletters yet for this hotel.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
