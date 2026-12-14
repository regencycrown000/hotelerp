import { useState, useEffect } from 'react';
import { Loader2, Search, FileText, Download, Eye, Plus } from 'lucide-react';
import { financialService } from '../../../services/financialService';

export default function InvoicesList() {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setIsLoading(true);
        const data = await financialService.getInvoices();
        setInvoices(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Paid': return <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold shadow-sm">Paid</span>;
      case 'Pending': return <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-bold shadow-sm">Pending</span>;
      case 'Overdue': return <span className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-bold shadow-sm">Overdue</span>;
      default: return <span className="px-3 py-1 bg-slate-50 text-slate-700 border border-slate-200 rounded-full text-xs font-bold shadow-sm">{status}</span>;
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.guest.toLowerCase().includes(searchQuery.toLowerCase()) || inv.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate top-line metrics
  const totalOutstanding = invoices.filter(i => i.status !== 'Paid').reduce((sum, i) => sum + i.amount, 0);
  const overdueCount = invoices.filter(i => i.status === 'Overdue').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Invoices & Billing</h1>
          <p className="text-sm text-slate-500 mt-1">Manage guest folios, corporate billing, and outstanding balances.</p>
        </div>
        <button className="flex items-center px-5 py-2.5 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 transition-colors shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> Generate Custom Invoice
        </button>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Outstanding</p>
            <h3 className="text-3xl font-black text-slate-900">{formatINR(totalOutstanding)}</h3>
          </div>
        </div>
        <div className="bg-rose-50 p-6 rounded-xl shadow-sm border border-rose-100 flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-rose-600 uppercase tracking-wider mb-1">Overdue Invoices</p>
            <h3 className="text-3xl font-black text-rose-700">{overdueCount}</h3>
          </div>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Filters & Search */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex gap-2">
            {['All', 'Pending', 'Paid', 'Overdue'].map(f => (
              <button 
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${
                  statusFilter === f ? 'bg-slate-800 text-white shadow-md' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by guest name or invoice #..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-[#000082] focus:border-[#000082] outline-none transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 text-slate-400 animate-spin" /></div>
        ) : filteredInvoices.length === 0 ? (
          <div className="p-24 text-center">
            <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-medium text-slate-900">No Invoices Found</h3>
            <p className="text-slate-500 text-sm mt-1">Adjust your filters or search query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Invoice / Date</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Guest / Entity</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Room</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-center">Status</th>
                  <th className="px-6 py-4 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredInvoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{inv.id}</div>
                      <div className="text-xs text-slate-500 mt-0.5">Issued: {inv.issueDate}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">{inv.guest}</td>
                    <td className="px-6 py-4 text-slate-500">{inv.room}</td>
                    <td className="px-6 py-4 font-black text-slate-900 text-base">{formatINR(inv.amount)}</td>
                    <td className="px-6 py-4 text-center">{getStatusBadge(inv.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-slate-400 hover:text-[#000082] hover:bg-blue-50 rounded-lg transition-colors" title="View Invoice">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Download PDF">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
