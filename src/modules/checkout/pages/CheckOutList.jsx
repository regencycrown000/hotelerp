import { useState } from 'react';
import { Search, LogOut, CheckCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { checkOutMockData } from '../../../mock/checkOutData';

export default function CheckOutList() {
  const { todaysDepartures } = checkOutMockData;
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDepartures = todaysDepartures.filter(d => 
    d.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.room.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Today's Departures</h1>
        <p className="text-sm text-slate-500 mt-1">Manage check-outs and final folio settlements.</p>
      </div>

      <div className="bg-white rounded-lg shadow-card border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-md leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 sm:text-sm"
              placeholder="Search by name or room number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Room & Guest</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Stay Dates</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Total Charges</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Balance Due</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredDepartures.map((departure) => (
                <tr key={departure.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded bg-brand-50 flex items-center justify-center text-brand-700 font-bold text-sm border border-brand-100 mr-4">
                        {departure.room}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{departure.guestName}</div>
                        <div className="text-xs text-slate-500">{departure.roomType}</div>
                      </div>
                    </div>
                    {departure.notes && (
                      <div className="text-xs text-amber-600 mt-2 flex items-center ml-14">
                        <AlertCircle className="w-3 h-3 mr-1" /> {departure.notes}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{departure.checkIn}</div>
                    <div className="text-xs text-slate-500">to {departure.checkOut}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                    ${departure.totalCharges.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {departure.balanceDue > 0 ? (
                      <span className="inline-flex items-center text-sm font-bold text-red-600">
                        ${departure.balanceDue.toFixed(2)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-sm font-medium text-green-600">
                        <CheckCircle className="w-4 h-4 mr-1" /> Settled
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Link 
                      to={`/check-out/${departure.id}`}
                      className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded text-sm font-medium hover:bg-brand-700 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Review Folio
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
