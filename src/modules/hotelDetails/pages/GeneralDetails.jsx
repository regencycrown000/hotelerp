import { useState, useEffect } from 'react';
import { Save, Building2, CheckCircle2 } from 'lucide-react';
import { useActiveProperty, usePms } from '../../../store/pmsStore';

export default function GeneralDetails() {
  const { property, propertyId } = useActiveProperty();
  const [properties, setProperties] = usePms('properties');
  const [activeTab, setActiveTab] = useState('PROPERTY PROFILE');
  const [savedMsg, setSavedMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    phone: '',
    email: '',
    gstin: '',
    checkInTime: '12:00',
    checkOutTime: '11:00',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    logo: '',
    status: 'Active',
    bankAccount: {
      bankName: '',
      beneficiaryName: '',
      accountType: 'Current',
      accountNumber: '',
      ifscCode: '',
      branch: '',
      invisibleOnVoucher: false,
      stopPayment: false,
    },
    socialLinks: {
      website: '',
      instagram: '',
      facebook: '',
      googleMaps: '',
    },
    description: '',
  });

  useEffect(() => {
    if (!property) return;
    setForm({
      name: property.name || '',
      code: property.code || '',
      address: property.address || '',
      city: property.city || '',
      state: property.state || '',
      phone: property.phone || '',
      email: property.email || '',
      gstin: property.gstin || '',
      checkInTime: property.checkInTime || '12:00',
      checkOutTime: property.checkOutTime || '11:00',
      currency: property.currency || 'INR',
      timezone: property.timezone || 'Asia/Kolkata',
      logo: property.logo || '',
      status: property.status || 'Active',
      bankAccount: {
        bankName: '',
        beneficiaryName: '',
        accountType: 'Current',
        accountNumber: '',
        ifscCode: '',
        branch: '',
        invisibleOnVoucher: false,
        stopPayment: false,
        ...(property.bankAccount || {}),
      },
      socialLinks: {
        website: '',
        instagram: '',
        facebook: '',
        googleMaps: '',
        ...(property.socialLinks || {}),
      },
      description: property.description || '',
    });
  }, [propertyId, property?.id]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert('Hotel name is required.');
    setProperties(
      properties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              ...form,
              name: form.name.trim(),
              code: (form.code || form.name.slice(0, 3)).toUpperCase().slice(0, 6),
            }
          : p
      )
    );
    setSavedMsg(`Saved profile for ${form.name.trim()}`);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const tabs = ['PROPERTY PROFILE', 'BANK ACCOUNT', 'SOCIAL LINKS', 'OVERVIEW'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">General Details</h1>
          <p className="text-sm text-slate-500 mt-1">
            Editing active property: <span className="font-bold text-[#000082]">{property?.name}</span>
          </p>
        </div>
        {savedMsg && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" /> {savedMsg}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-xs font-bold whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'bg-white text-[#000082] border-t-2 border-t-[#000082]'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 border-t-2 border-t-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="p-6">
          {activeTab === 'PROPERTY PROFILE' && (
            <div className="space-y-5 max-w-4xl">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#000082] font-black">
                  {form.logo ? <img src={form.logo} alt={form.name} className="w-full h-full object-cover rounded-xl" /> : <Building2 className="w-6 h-6" />}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{form.name || 'Hotel Profile'}</h2>
                  <p className="text-xs text-slate-500">Property ID: {propertyId}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hotel Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Hotel Code</label>
                  <input value={form.code} maxLength={6} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">City</label>
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">State</label>
                  <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">GSTIN</label>
                  <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Check-In Time</label>
                  <input type="time" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Check-Out Time</label>
                  <input type="time" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Currency</label>
                  <input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Timezone</label>
                  <input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Logo URL</label>
                  <input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'BANK ACCOUNT' && (
            <div className="border border-slate-200 rounded-lg overflow-hidden max-w-4xl">
              <table className="min-w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {[
                    { label: 'Bank Name', key: 'bankName' },
                    { label: 'Beneficiary Name', key: 'beneficiaryName' },
                    { label: 'Account Type', key: 'accountType' },
                    { label: 'Account Number', key: 'accountNumber' },
                    { label: 'IFSC Code', key: 'ifscCode' },
                    { label: 'Branch', key: 'branch' },
                  ].map((field) => (
                    <tr key={field.key} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-bold text-slate-700 w-1/3 bg-slate-50/30">{field.label}</td>
                      <td className="px-6 py-3">
                        <input
                          type="text"
                          value={form.bankAccount[field.key] || ''}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              bankAccount: { ...form.bankAccount, [field.key]: e.target.value },
                            })
                          }
                          className="w-full max-w-md border border-slate-200 focus:border-[#000082] rounded px-3 py-1.5 focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'SOCIAL LINKS' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
              {[
                { label: 'Website URL', key: 'website', placeholder: 'https://...' },
                { label: 'Instagram', key: 'instagram', placeholder: 'https://instagram.com/...' },
                { label: 'Facebook', key: 'facebook', placeholder: 'https://facebook.com/...' },
                { label: 'Google Maps Link', key: 'googleMaps', placeholder: 'https://maps.google.com/...' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{f.label}</label>
                  <input
                    value={form.socialLinks[f.key] || ''}
                    onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [f.key]: e.target.value } })}
                    placeholder={f.placeholder}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'OVERVIEW' && (
            <div className="max-w-4xl">
              <label className="block text-xs font-bold text-slate-600 mb-2">Hotel Overview & Description</label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Describe this hotel for vouchers, invoices, and the booking engine..."
              />
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <button type="submit" className="flex items-center px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm">
              <Save className="w-4 h-4 mr-2" /> Save Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
