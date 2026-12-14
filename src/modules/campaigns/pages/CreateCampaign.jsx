import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Download, Image, Megaphone, MousePointerClick, Palette, Save, Trash2, Type, AlignLeft } from 'lucide-react';
import { newId, readRaw, useActiveProperty, usePms, writeRaw } from '../../../store/pmsStore';
import { DEFAULT_BRAND, downloadFile, newsletterHtml } from '../newsletter';

// Newsletter builder for the selected hotel. Campaigns are stored per hotel; the hotel's
// branding (colour, logo, footer) is stored on the hotel. LuxePMS has no email-sending
// service, so a finished newsletter is exported as HTML (or a recipient list) for any mail tool.
const BLOCKS = [
  { kind: 'heading', label: 'Heading', icon: Type },
  { kind: 'text', label: 'Text', icon: AlignLeft },
  { kind: 'image', label: 'Image', icon: Image },
  { kind: 'button', label: 'Button', icon: MousePointerClick },
];
const AUDIENCES = ['All guests', 'VIP guests', 'Normal guests'];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { property } = useActiveProperty();
  const [campaigns, setCampaigns] = usePms('campaigns');
  const [guests] = usePms('guests');
  const existing = campaigns.find((c) => c.id === params.get('id'));
  const [form, setForm] = useState(() => existing || {
    title: '',
    subject: '',
    audience: 'All guests',
    status: 'Draft',
    blocks: [
      { id: newId('BL'), kind: 'heading', text: 'Special offer for our guests' },
      { id: newId('BL'), kind: 'text', text: 'Write your message here.' },
      { id: newId('BL'), kind: 'button', text: 'Book now', url: '' },
    ],
  });
  const [brand, setBrand] = useState({ ...DEFAULT_BRAND, ...(property?.branding || {}) });

  const recipients = useMemo(() => guests.filter((g) => g.email && (
    form.audience === 'All guests' || (form.audience === 'VIP guests' ? g.type === 'VIP' : (g.type || 'Normal') !== 'VIP')
  )), [guests, form.audience]);
  const html = newsletterHtml(form, { ...property, branding: brand });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setBlock = (id, patch) => setForm((f) => ({ ...f, blocks: f.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)) }));
  const moveBlock = (i, dir) => setForm((f) => {
    const blocks = [...f.blocks];
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return f;
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    return { ...f, blocks };
  });

  const saveBranding = () => {
    writeRaw('properties', readRaw('properties').map((p) => (p.id === property.id ? { ...p, branding: brand } : p)));
    alert(`Branding saved for ${property.name}.`);
  };

  const save = (status = form.status) => {
    if (!form.title.trim()) return alert('Give the newsletter a name.');
    const entry = { ...form, status, id: form.id || newId('CMP'), updatedAt: new Date().toISOString(), createdAt: form.createdAt || new Date().toISOString() };
    setCampaigns((prev) => (prev.some((c) => c.id === entry.id) ? prev.map((c) => (c.id === entry.id ? entry : c)) : [entry, ...prev]));
    setForm(entry);
    return entry;
  };

  const exportHtml = () => {
    const entry = save();
    if (entry) downloadFile(`${entry.title.replace(/[^\w-]+/g, '_')}.html`, html);
  };
  const exportRecipients = () => {
    const rows = [['Name', 'Email', 'Type'], ...recipients.map((g) => [g.name, g.email, g.type || 'Normal'])];
    downloadFile(`${(form.title || 'recipients').replace(/[^\w-]+/g, '_')}_recipients.csv`, rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  };

  const inputCls = 'w-full border border-slate-300 rounded-md px-3 py-2 text-sm';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Newsletter Builder</h1>
          <p className="text-sm text-slate-500 mt-1">For {property?.name}. Export the finished newsletter as HTML for your email tool.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { if (save()) navigate('/campaigns/dashboard'); }} className="flex items-center px-4 py-2 border border-slate-300 rounded-md text-sm font-bold text-slate-700 bg-white"><Save className="w-4 h-4 mr-1.5" /> Save draft</button>
          <button onClick={exportHtml} className="flex items-center px-4 py-2 bg-[#000082] rounded-md text-sm font-bold text-white"><Download className="w-4 h-4 mr-1.5" /> Save & export HTML</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center"><Megaphone className="w-4 h-4 mr-2 text-[#000082]" /> Campaign</h2>
            <input value={form.title} onChange={set('title')} placeholder="Name, e.g. Monsoon offer 2027" className={inputCls} />
            <input value={form.subject} onChange={set('subject')} placeholder="Email subject line" className={inputCls} />
            <div className="flex items-center gap-3">
              <select value={form.audience} onChange={set('audience')} className={inputCls}>
                {AUDIENCES.map((a) => <option key={a}>{a}</option>)}
              </select>
              <button onClick={exportRecipients} className="whitespace-nowrap text-xs font-bold text-[#000082]">{recipients.length} with email · download list</button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-800">Content</h2>
            {form.blocks.map((b, i) => (
              <div key={b.id} className="border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                  {BLOCKS.find((x) => x.kind === b.kind)?.label}
                  <div className="flex gap-1">
                    <button onClick={() => moveBlock(i, -1)} title="Move up" className="p-1 hover:bg-slate-100 rounded"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={() => moveBlock(i, 1)} title="Move down" className="p-1 hover:bg-slate-100 rounded"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setForm((f) => ({ ...f, blocks: f.blocks.filter((x) => x.id !== b.id) }))} title="Remove" className="p-1 hover:bg-rose-50 rounded text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                {b.kind === 'text'
                  ? <textarea rows={4} value={b.text} onChange={(e) => setBlock(b.id, { text: e.target.value })} className={inputCls} />
                  : <input value={b.text || ''} onChange={(e) => setBlock(b.id, { text: e.target.value })} placeholder={b.kind === 'image' ? 'Image description' : b.kind === 'button' ? 'Button text' : 'Heading'} className={inputCls} />}
                {(b.kind === 'image' || b.kind === 'button') && (
                  <input value={b.url || ''} onChange={(e) => setBlock(b.id, { url: e.target.value })} placeholder={b.kind === 'image' ? 'Image link (https://...)' : 'Button link (https://...)'} className={inputCls} />
                )}
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              {BLOCKS.map(({ kind, label, icon: Icon }) => (
                <button key={kind} onClick={() => setForm((f) => ({ ...f, blocks: [...f.blocks, { id: newId('BL'), kind, text: '', url: '' }] }))} className="flex items-center px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50">
                  <Icon className="w-3.5 h-3.5 mr-1" /> {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center"><Palette className="w-4 h-4 mr-2 text-[#000082]" /> {property?.name} branding</h2>
            <div className="flex items-center gap-3">
              <input type="color" value={brand.color} onChange={(e) => setBrand((b) => ({ ...b, color: e.target.value }))} className="h-9 w-14 border border-slate-300 rounded" aria-label="Brand colour" />
              <input value={brand.logo} onChange={(e) => setBrand((b) => ({ ...b, logo: e.target.value }))} placeholder="Logo link (https://...)" className={inputCls} />
            </div>
            <input value={brand.footer} onChange={(e) => setBrand((b) => ({ ...b, footer: e.target.value }))} placeholder="Footer text, e.g. Thank you for staying with us" className={inputCls} />
            <button onClick={saveBranding} className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-bold">Save branding for this hotel</button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden lg:sticky lg:top-4 h-fit">
          <div className="p-3 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">Preview{form.subject ? ` · ${form.subject}` : ''}</div>
          <iframe title="Newsletter preview" srcDoc={html} sandbox="" className="w-full h-[720px] border-0" />
        </div>
      </div>
    </div>
  );
}
