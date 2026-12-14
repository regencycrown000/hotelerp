import { useState, useEffect } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useActiveProperty, usePms } from '../../../store/pmsStore';

const DEFAULT_POLICY = {
  transportPolicy: 'Paid transportation on call',
  smokingPolicy: 'Not-Allowed',
  liquorPolicy: 'Not-Allowed',
  petsPolicy: 'Not-Allowed',
  couplePolicy: 'Allowed with valid ID',
  cancellationPolicy: 'Free cancellation up to 24 hours before check-in.',
  termsAndConditions: 'Valid government-issued photo ID is mandatory at check-in for all guests.',
};

export default function PropertyPolicy() {
  const { property, propertyId } = useActiveProperty();
  const [properties, setProperties] = usePms('properties');
  const [activeTab, setActiveTab] = useState('PROPERTY POLICY');
  const [formData, setFormData] = useState(DEFAULT_POLICY);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setFormData({ ...DEFAULT_POLICY, ...(property?.policy || {}) });
  }, [propertyId, property?.id]);

  const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setProperties(
      properties.map((p) => (p.id === propertyId ? { ...p, policy: formData } : p))
    );
    setSavedMsg(`Policies saved for ${property?.name}`);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Property Policy</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure hotel rules and guest policies for <span className="font-bold text-[#000082]">{property?.name}</span>.
          </p>
        </div>
        {savedMsg && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" /> {savedMsg}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200 bg-slate-50 text-sm font-bold text-slate-500">
          {['PROPERTY POLICY', 'CANCELLATION POLICY', 'TERMS & CONDITIONS'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-center transition-colors ${
                activeTab === tab ? 'bg-white text-[#000082] border-t-2 border-[#000082]' : 'hover:bg-slate-100 border-t-2 border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {activeTab === 'PROPERTY POLICY' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 max-w-4xl">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Transport Policies</label>
                <select value={formData.transportPolicy} onChange={(e) => handleChange('transportPolicy', e.target.value)} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                  <option>Paid transportation on call</option>
                  <option>Complimentary airport shuttle</option>
                  <option>Not available</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Smoking Policies</label>
                <select value={formData.smokingPolicy} onChange={(e) => handleChange('smokingPolicy', e.target.value)} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                  <option>Allowed</option>
                  <option>Not-Allowed</option>
                  <option>Designated areas only</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Liquor Policies</label>
                <select value={formData.liquorPolicy} onChange={(e) => handleChange('liquorPolicy', e.target.value)} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                  <option>Allowed</option>
                  <option>Not-Allowed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Pets Policy</label>
                <select value={formData.petsPolicy} onChange={(e) => handleChange('petsPolicy', e.target.value)} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                  <option>Allowed</option>
                  <option>Not-Allowed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Unmarried Couples Policy</label>
                <select value={formData.couplePolicy} onChange={(e) => handleChange('couplePolicy', e.target.value)} className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                  <option>Allowed with valid ID</option>
                  <option>Not-Allowed</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'CANCELLATION POLICY' && (
            <div className="max-w-3xl">
              <label className="block text-xs font-bold text-slate-600 mb-2">Cancellation Policy</label>
              <textarea
                rows={5}
                value={formData.cancellationPolicy}
                onChange={(e) => handleChange('cancellationPolicy', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}

          {activeTab === 'TERMS & CONDITIONS' && (
            <div className="max-w-3xl">
              <label className="block text-xs font-bold text-slate-600 mb-2">Terms & Conditions</label>
              <textarea
                rows={6}
                value={formData.termsAndConditions}
                onChange={(e) => handleChange('termsAndConditions', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button type="submit" className="flex items-center px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm">
              <Save className="w-4 h-4 mr-2" /> Save Policy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
