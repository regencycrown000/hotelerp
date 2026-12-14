import { useState } from 'react';
import { Search, UserCheck, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { checkInMockData } from '../../../mock/checkInData';

export default function CheckInList() {
  const { todaysArrivals } = checkInMockData;
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArrivals = todaysArrivals.filter(a => 
    a.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Today's Arrivals</h1>
        <p className="text-sm text-slate-500 mt-1">Manage pending check-ins for August 18, 2026.</p>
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
              placeholder="Search arrivals by name or confirmation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Guest Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Reservation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Room Details</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Balance</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredArrivals.map((arrival) => (
                <tr key={arrival.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-slate-900">{arrival.guestName}</div>
                    {arrival.notes && (
                      <div className="text-xs text-amber-600 mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" /> {arrival.notes}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-brand-600">{arrival.id}</div>
                    <div className="text-xs text-slate-500">{arrival.guests} Pax • {arrival.checkOut}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{arrival.roomType}</div>
                    <div className="text-xs text-slate-500">
                      {arrival.assignedRoom ? `Room ${arrival.assignedRoom} Assigned` : 'Unassigned'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 text-right">
                    ${arrival.balanceDue.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Link 
                      to={`/check-in/${arrival.id}`}
                      className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded text-sm font-medium hover:bg-brand-700 transition-colors"
                    >
                      <UserCheck className="w-4 h-4 mr-2" /> Start Check-In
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
