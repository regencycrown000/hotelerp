import { useState, useMemo } from 'react';
import { 
  Search, Filter, Plus, Calendar, 
  Loader2, Edit, Trash2, ChevronLeft, ChevronRight, X, ArrowDownToLine, ArrowUpFromLine
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGlobalState } from '../../../context/GlobalStateContext';

export default function ReservationList() {
  const { bookings, updateBookingStatus, updateBooking, deleteBooking } = useGlobalState();
  
  // State for Filters and Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // State for Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;
  
  // State for UI
  const [updatingId, setUpdatingId] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null); // holds the booking object to edit
  const [availableRooms, setAvailableRooms] = useState([]); // holds list of rooms for assignment

  // Fetch rooms for the dropdown
  useMemo(() => {
    const savedRooms = JSON.parse(localStorage.getItem('global_rooms') || '[]');
    if (savedRooms.length > 0) {
      setAvailableRooms(savedRooms.filter(r => r.status !== 'Occupied' && r.status !== 'Maintenance' && r.condition !== 'Out of Order'));
    } else {
      // Fallback
      setAvailableRooms([
        { id: '101', type: 'Classic King Room', status: 'Available' },
        { id: '105', type: 'Classic King Room', status: 'Available' },
        { id: '204', type: 'Classic King Room', status: 'Available' }
      ]);
    }
  }, []);

  const handleStatusChange = (id, newStatus) => {
    setUpdatingId(id);
    setTimeout(() => {
      updateBookingStatus(id, newStatus);
      setUpdatingId(null);
    }, 400); // Add a small fake delay for premium feel
  };

  const handleDelete = (idToRemove) => {
    if (window.confirm('Are you sure you want to cancel and delete this reservation? This action cannot be undone.')) {
      deleteBooking(idToRemove);
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (editingBooking) {
      updateBooking(editingBooking.id, editingBooking);
      setEditingBooking(null);
    }
  };

  // Filter Logic
  const filteredReservations = useMemo(() => {
    return bookings.filter(res => {
      const name = res.guestName || res.guest || "";
      const id = res.id || "";
      
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            id.toLowerCase().includes(searchTerm.toLowerCase());
                            
      const matchesStatus = statusFilter === 'All' || res.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchTerm, statusFilter]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredReservations.length / itemsPerPage);
  const paginatedReservations = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReservations.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReservations, currentPage]);

  // Reset page when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Confirmed': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Checked-In': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Checked-Out': return 'bg-slate-50 text-slate-700 border-slate-200';
      case 'Cancelled': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6 bg-[#f8faff] min-h-screen">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-[28px] font-black text-slate-900 tracking-tight">Reservations</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Manage upcoming bookings, inquiries, and room assignments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/bookings/create" className="flex items-center px-4 py-2.5 bg-indigo-600 rounded-lg text-sm font-bold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all transform hover:scale-[1.02]">
            <Plus className="w-4 h-4 mr-2" /> New Booking
          </Link>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
        
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="Search by Guest Name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative flex items-center bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2.5">
              <Filter className="w-4 h-4 text-slate-400 mr-2" />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Checked-In">Checked-In</option>
                <option value="Checked-Out">Checked-Out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Reservation</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Guest</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Stay Dates</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Room</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-right">Total</th>
                <th className="px-6 py-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginatedReservations.length > 0 ? (
                paginatedReservations.map((reservation) => (
                  <tr key={reservation.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <Link to={`/reservations/${reservation.id}`} className="font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
                        {reservation.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 flex items-center min-w-[200px]">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs mr-3 shadow-sm shrink-0">
                        {(reservation.guestName || reservation.guest || "G").charAt(0)}
                      </div>
                      <div className="font-bold text-slate-900 truncate">
                        {reservation.guestName || reservation.guest || "Guest"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center font-medium text-slate-600">
                        <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                        {reservation.stayDates ? reservation.stayDates : (
                          <>{reservation.checkIn} <span className="mx-1.5 text-slate-300">to</span> {reservation.checkOut}</>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-700">{reservation.roomType || "Room"}</div>
                      <div className="text-[11px] text-slate-500 font-medium">Room: {reservation.roomNumber || reservation.room || "Unassigned"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold border ${getStatusColor(reservation.status)}`}>
                        {reservation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-black text-slate-900">
                        ₹{(Number(reservation.total) || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {updatingId === reservation.id ? (
                        <Loader2 className="w-5 h-5 text-indigo-600 animate-spin inline-block mr-2" />
                      ) : (
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          
                          {/* Quick Action Buttons */}
                          {reservation.status === 'Confirmed' && (
                            <button 
                              onClick={() => handleStatusChange(reservation.id, 'Checked-In')}
                              title="Check In"
                              className="text-emerald-600 bg-emerald-50 hover:bg-emerald-100 p-2 rounded-lg transition-colors border border-emerald-100 shadow-sm"
                            >
                              <ArrowDownToLine className="w-4 h-4" />
                            </button>
                          )}
                          {reservation.status === 'Checked-In' && (
                            <button 
                              onClick={() => handleStatusChange(reservation.id, 'Checked-Out')}
                              title="Check Out"
                              className="text-amber-600 bg-amber-50 hover:bg-amber-100 p-2 rounded-lg transition-colors border border-amber-100 shadow-sm"
                            >
                              <ArrowUpFromLine className="w-4 h-4" />
                            </button>
                          )}

                          {/* Edit Button */}
                          <button 
                            onClick={() => setEditingBooking(reservation)}
                            title="Edit Reservation"
                            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-lg transition-colors border border-indigo-100 shadow-sm"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          
                          {/* Cancel Button */}
                          <button 
                            onClick={() => handleDelete(reservation.id)}
                            title="Delete"
                            className="text-rose-600 bg-rose-50 hover:bg-rose-100 p-2 rounded-lg transition-colors border border-rose-100 shadow-sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
                      <Search className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-900 font-bold">No reservations found</p>
                    <p className="text-slate-500 text-sm mt-1">Try adjusting your filters or search terms.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 0 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Showing <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, filteredReservations.length)}</span> of <span className="font-bold text-slate-900">{filteredReservations.length}</span> results
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors shadow-sm ${
                      currentPage === page 
                        ? 'bg-indigo-600 text-white border border-indigo-600' 
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modern Edit Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="font-black text-slate-900 text-lg">Edit Reservation</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">{editingBooking.id} • {editingBooking.guestName || editingBooking.guest}</p>
              </div>
              <button 
                onClick={() => setEditingBooking(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveEdit} className="p-6 space-y-5">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="date"
                      required
                      value={editingBooking.checkIn || ''}
                      onChange={(e) => setEditingBooking({...editingBooking, checkIn: e.target.value})}
                      className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="date"
                      required
                      value={editingBooking.checkOut || ''}
                      onChange={(e) => setEditingBooking({...editingBooking, checkOut: e.target.value})}
                      className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Room Assignment</label>
                <select 
                  value={editingBooking.roomNumber || editingBooking.room || ''}
                  onChange={(e) => setEditingBooking({...editingBooking, roomNumber: e.target.value, room: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  <optgroup label="Available Rooms">
                    {availableRooms.map(room => (
                      <option key={room.id} value={room.roomNumber || room.id}>
                        Room {room.roomNumber || room.id} ({room.categoryName || room.type || 'Standard'})
                      </option>
                    ))}
                  </optgroup>
                  {/* Keep the current room if it's already assigned but not in available array */}
                  {(editingBooking.roomNumber || editingBooking.room) && !availableRooms.find(r => r.id === (editingBooking.roomNumber || editingBooking.room)) && (
                    <option value={editingBooking.roomNumber || editingBooking.room}>
                      Room {editingBooking.roomNumber || editingBooking.room} (Current)
                    </option>
                  )}
                </select>
              </div>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                <select 
                  value={editingBooking.status}
                  onChange={(e) => setEditingBooking({...editingBooking, status: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Checked-In">Checked-In</option>
                  <option value="Checked-Out">Checked-Out</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
