import { useState, useEffect } from 'react';
import { Loader2, ExternalLink } from 'lucide-react';
import { hotelDetailsService } from '../../../services/hotelDetailsService';

export default function Support() {
  const [activeTab, setActiveTab] = useState('CREDENTIALS');
  const [credentials, setCredentials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const tabs = ['CREDENTIALS', 'ROOM MAPPING', 'RATE PLAN MAPPING'];

  useEffect(() => {
    const fetchCredentials = async () => {
      try {
        setIsLoading(true);
        const data = await hotelDetailsService.getOtaCredentials();
        setCredentials(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (activeTab === 'CREDENTIALS') {
      fetchCredentials();
    } else {
      setIsLoading(false);
    }
  }, [activeTab]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Support & OTA Mapping</h1>
        <p className="text-sm text-slate-500 mt-1">Manage channel manager credentials and inventory mappings.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            ONLINE TRAVEL AGENT DETAILS OF BIGMALL RESIDENCY
          </h2>
        </div>

        {/* TABS */}
        <div className="flex border-b border-slate-200 bg-slate-50/50 text-sm font-bold text-slate-400">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-center transition-colors ${
                activeTab === tab ? 'bg-white text-teal-500 border-t-2 border-teal-500 shadow-[0_1px_0_0_white]' : 'hover:bg-slate-100 hover:text-slate-600 border-t-2 border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div className="p-0">
          {activeTab === 'CREDENTIALS' && (
            isLoading ? (
              <div className="flex justify-center p-16 text-teal-500"><Loader2 className="w-8 h-8 animate-spin" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-white border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 font-bold text-slate-700 w-12">#</th>
                      <th className="px-6 py-4 font-bold text-slate-700">Channel Name</th>
                      <th className="px-6 py-4 font-bold text-slate-700">HotelID</th>
                      <th className="px-6 py-4 font-bold text-slate-700">UserName</th>
                      <th className="px-6 py-4 font-bold text-slate-700">Password</th>
                      <th className="px-6 py-4 font-bold text-slate-700">Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {credentials.map((cred, index) => (
                      <tr key={cred.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-slate-500">{index + 1}</td>
                        <td className="px-6 py-4 text-slate-900 font-medium">{cred.channel}</td>
                        <td className="px-6 py-4 text-slate-700">{cred.hotelId}</td>
                        <td className="px-6 py-4 text-slate-700">{cred.userName}</td>
                        <td className="px-6 py-4 text-slate-400 font-mono tracking-widest">{cred.password}</td>
                        <td className="px-6 py-4">
                          <a href="#" className="flex items-center text-sky-500 hover:text-sky-700 font-medium transition-colors">
                            {cred.link} <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {activeTab !== 'CREDENTIALS' && (
            <div className="p-24 text-center text-slate-400">
              <p>Configuration panel for {activeTab} will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM INFORMATION PANEL */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden min-h-[200px]">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            INFORMATION OF BIGMALL RESIDENCY
          </h2>
        </div>
        <div className="p-6">
          {/* Empty state mimicking the screenshot */}
        </div>
      </div>
    </div>
  );
}
