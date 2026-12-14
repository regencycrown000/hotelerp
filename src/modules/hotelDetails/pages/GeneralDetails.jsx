import { useState, useEffect } from 'react';
import { Loader2, EyeOff, XCircle, Save } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function GeneralDetails() {
  const [activeTab, setActiveTab] = useState('BANK ACCOUNT');
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const tabs = ['BANK ACCOUNT', 'OVERVIEW', 'SOCIAL LINKS', 'MENU LIST', 'SETTINGS', 'DOCUMENTS'];

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        const data = await hotelDetailsService.getGeneralDetails();
        setDetails(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetails();
  }, []);

  const handleInputChange = (field, value) => {
    setDetails(prev => ({
      ...prev,
      bankAccount: { ...prev.bankAccount, [field]: value }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await hotelDetailsService.updateGeneralDetails('bankAccount', details.bankAccount);
      alert('Bank details saved successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-24 text-brand-600"><Loader2 className="w-10 h-10 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">General Details</h1>
        <p className="text-sm text-slate-500 mt-1">Manage core hotel identity, banking, and documentation.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* TAB NAVIGATION */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-xs font-bold whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'bg-white text-teal-500 border-t-2 border-t-teal-500 shadow-[0_2px_0_0_white]' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 border-t-2 border-t-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB CONTENT: BANK ACCOUNT */}
        {activeTab === 'BANK ACCOUNT' && (
          <form onSubmit={handleSave} className="p-6">
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="min-w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {[
                    { label: 'Bank Name', key: 'bankName' },
                    { label: 'Beneficiary Name', key: 'beneficiaryName' },
                    { label: 'Account Type', key: 'accountType' },
                    { label: 'Account Number', key: 'accountNumber' },
                    { label: 'IFSC Code', key: 'ifscCode' },
                    { label: 'Branch', key: 'branch' }
                  ].map((field) => (
                    <tr key={field.key} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-bold text-slate-700 w-1/3 bg-slate-50/30">
                        {field.label}
                      </td>
                      <td className="px-6 py-3">
                        <input 
                          type="text" 
                          value={details.bankAccount[field.key] || ''}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          className="w-full max-w-md border border-transparent hover:border-slate-300 focus:border-teal-500 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="flex items-center px-4 py-2 bg-rose-400 text-white rounded text-sm font-bold hover:bg-rose-500 transition-colors shadow-sm">
                <EyeOff className="w-4 h-4 mr-2" /> Invisible On Voucher
              </button>
              <button type="button" className="flex items-center px-4 py-2 bg-[#8CC63F] text-white rounded text-sm font-bold hover:bg-[#7ab034] transition-colors shadow-sm">
                <XCircle className="w-4 h-4 mr-2" /> Stop Payment
              </button>
              <div className="flex-1 flex justify-end">
                <button type="submit" disabled={isSaving} className="flex items-center px-6 py-2 bg-slate-800 text-white rounded text-sm font-bold hover:bg-slate-900 transition-colors disabled:opacity-50 shadow-sm">
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} Save Details
                </button>
              </div>
            </div>
          </form>
        )}

        {/* PLACEHOLDER FOR OTHER TABS */}
        {activeTab !== 'BANK ACCOUNT' && (
          <div className="p-16 text-center text-slate-400">
            <h3 className="text-lg font-medium text-slate-800 mb-2">{activeTab}</h3>
            <p>Configuration panel for {activeTab.toLowerCase()} will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
