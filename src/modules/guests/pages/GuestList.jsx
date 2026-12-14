import { useState } from 'react';
import { Search, Download, Plus, Mail, Phone, Edit, Trash2, X, UploadCloud, FileText, UserSquare2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useActiveProperty, usePms } from '../../../store/pmsStore';
import { downloadCsv, toCsv } from '../../reports/reportData';

export default function GuestList() {
  // --- STATE ---
  const { property } = useActiveProperty();
  const [guests, setGuests] = usePms('guests');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null); 
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    address: '',
    companyName: '',
    companyAddress: '',
    type: 'Normal',
    nationality: '',
    idType: 'Aadhaar / National ID',
    idNumber: '',
    idFileName: '',
    tier: 'Silver',
    status: 'Active'
  });

  // --- ACTIONS ---
  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', phone: '', dob: '', address: '', companyName: '', companyAddress: '', type: 'Normal', nationality: '', idType: 'Aadhaar / National ID', idNumber: '', idFileName: '', tier: 'Silver', status: 'Active' });
    setShowModal(true);
  };

  const handleOpenEdit = (guest) => {
    setEditingId(guest.id);
    setFormData({ 
      name: guest.name || '', 
      email: guest.email || '', 
      phone: guest.phone || '', 
      dob: guest.dob || '',
      address: guest.address || '',
      companyName: guest.companyName || '',
      companyAddress: guest.companyAddress || '',
      type: guest.type || 'Normal',
      nationality: guest.nationality || '',
      idType: guest.idType || 'Aadhaar / National ID',
      idNumber: guest.idNumber || '',
      idFileName: guest.idFileName || '',
      tier: guest.tier || 'Silver', 
      status: guest.status || 'Active' 
    });
    setShowModal(true);
  };

  const handleDelete = (idToRemove) => {
    if (window.confirm("Are you sure you want to delete this guest profile?")) {
      setGuests(prev => prev.filter(g => g.id !== idToRemove));
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, idFileName: file.name }));
    }
  };

  const handleSave = () => {
    if (!formData.name) {
      alert("Guest Name is required.");
      return;
    }

    if (editingId) {
      setGuests(prev => prev.map(g => g.id === editingId ? { ...g, ...formData } : g));
    } else {
      const newGuest = {
        id: `GST-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
        ...formData
      };
      setGuests(prev => [newGuest, ...prev]);
    }

    setShowModal(false);
  };

  // --- UTILS ---
  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getTierColor = (tier) => {
    switch(tier) {
      case 'Platinum': return 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
      case 'Gold': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Silver': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const filteredGuests = guests.filter(guest => 
    guest.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    guest.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    guest.phone.includes(searchQuery) ||
    guest.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 h-[calc(100vh-100px)] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Guest Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage guest profiles, loyalty tiers, and compliance documents.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              const slug = (property?.code || 'hotel').toLowerCase();
              downloadCsv(`${slug}-guests.csv`, toCsv([
                { key: 'id', label: 'ID' },
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Mobile' },
                { key: 'address', label: 'Address' },
                { key: 'companyName', label: 'Company Name' },
                { key: 'companyAddress', label: 'Company Address' },
                { key: 'type', label: 'Type' },
                { key: 'dob', label: 'Date of Birth' },
              ], filteredGuests));
            }}
            className="flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" /> Export Guests
          </button>
          <button 
            onClick={handleOpenNew}
            className="flex items-center px-4 py-2 bg-[#1a1a2e] text-white rounded-lg text-sm font-bold shadow-sm hover:bg-[#111122] transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" /> New Guest
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col flex-1 min-h-0">
        <div className="p-4 border-b border-slate-100 shrink-0">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Guest Name</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Contact Info</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">ID Verification</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Loyalty Tier</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredGuests.length > 0 ? (
                filteredGuests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs mr-3 shrink-0">
                          {getInitials(guest.name)}
                        </div>
                        <div>
                          <Link to={`/guests/${guest.id}`} className="font-bold text-slate-900 hover:text-indigo-600 transition-colors">
                            {guest.name}
                          </Link>
                          <div className="text-[11px] text-slate-500 font-medium">ID: {guest.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-slate-600">
                          <Mail className="w-3.5 h-3.5 mr-2 text-slate-400" />
                          <span className="text-xs">{guest.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center text-slate-600">
                          <Phone className="w-3.5 h-3.5 mr-2 text-slate-400" />
                          <span className="text-xs">{guest.phone || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {guest.idFileName ? (
                        <div className="flex items-center text-emerald-600">
                          <FileText className="w-3.5 h-3.5 mr-1.5" />
                          <span className="text-xs font-bold">Verified ({guest.idType})</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Pending Upload</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${getTierColor(guest.tier)}`}>
                        {guest.tier}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          to={`/guests/${guest.id}`}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="View Full Profile"
                        >
                          <UserSquare2 className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleOpenEdit(guest)} 
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit Guest"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(guest.id)} 
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded transition-colors"
                          title="Delete Guest"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    No guests found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT MODAL - EXPANDED VERSION */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50 shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Guest Profile' : 'Create New Guest'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8 overflow-y-auto">
              
              {/* Section 1: Basic Details */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082] focus:ring-1 focus:ring-[#000082]"
                      placeholder="e.g. Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082]"
                      placeholder="name@domain.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                    <input 
                      type="text" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082]"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                    <input 
                      type="date" 
                      value={formData.dob}
                      onChange={(e) => setFormData({...formData, dob: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nationality</label>
                    <input 
                      type="text" 
                      value={formData.nationality}
                      onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082]"
                      placeholder="e.g. Indian, American"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Compliance & Identity */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Identity & Verification</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ID Type</label>
                    <select 
                      value={formData.idType}
                      onChange={(e) => setFormData({...formData, idType: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082] bg-white"
                    >
                      <option value="Aadhaar / National ID">Aadhaar / National ID</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Voter ID">Voter ID</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ID Number</label>
                    <input 
                      type="text" 
                      value={formData.idNumber}
                      onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082]"
                      placeholder="e.g. P12345678"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Upload Document (Front & Back)</label>
                    <div className="mt-1 w-full flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors relative">
                      <div className="space-y-1 text-center">
                        <UploadCloud className="mx-auto h-8 w-8 text-slate-400" />
                        <div className="flex text-sm text-slate-600 justify-center">
                          <label className="relative cursor-pointer bg-white rounded-md font-bold text-[#000082] hover:text-blue-800 focus-within:outline-none">
                            <span>Upload a file</span>
                            <input type="file" className="sr-only" onChange={handleFileUpload} accept="image/*,.pdf" />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-slate-500">PNG, JPG, PDF up to 10MB</p>
                        {formData.idFileName && (
                          <div className="mt-3 flex items-center justify-center text-sm font-bold text-emerald-600 bg-emerald-50 py-1 px-3 rounded-full border border-emerald-200">
                            <FileText className="w-4 h-4 mr-1.5" />
                            {formData.idFileName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Settings & Company */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Address, Company & Type</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                    <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" placeholder="Street, City, State" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                    <input type="text" value={formData.companyName} onChange={(e) => setFormData({...formData, companyName: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company Address</label>
                    <input type="text" value={formData.companyAddress} onChange={(e) => setFormData({...formData, companyAddress: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Guest Type</label>
                    <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                      <option value="Normal">Normal</option>
                      <option value="VIP">VIP</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Loyalty Tier</label>
                    <select 
                      value={formData.tier}
                      onChange={(e) => setFormData({...formData, tier: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082] bg-white"
                    >
                      <option value="Platinum">Platinum</option>
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Account Status</label>
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#000082] bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end gap-3">
              <button 
                onClick={() => setShowModal(false)}
                className="px-6 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-6 py-2.5 text-sm font-bold text-white bg-[#1a1a2e] rounded-lg hover:bg-[#111122] transition-colors shadow-sm"
              >
                {editingId ? 'Save Changes' : 'Create Guest Profile'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
