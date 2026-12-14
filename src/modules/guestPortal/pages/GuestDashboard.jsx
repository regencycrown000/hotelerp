import { useState, useEffect } from 'react';
import { Coffee, CalendarClock, MessageSquare, CreditCard, Award, MapPin, ChefHat, LogOut, KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GuestDashboard() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentStay, setCurrentStay] = useState(null);
  const [guestProfile, setGuestProfile] = useState(null);
  
  // Login Form State
  const [roomNumber, setRoomNumber] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');

  // --- AUTHENTICATION LOGIC ---
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const savedGuests = JSON.parse(localStorage.getItem('global_guests') || '[]');

    // Find a checked-in booking that matches the room number and includes the last name
    const activeBooking = savedBookings.find(b => {
      const bRoom = (b.roomNumber || b.room || "").toString();
      const bGuest = (b.guestName || b.guest || "").toLowerCase();
      return b.status === 'Checked-In' && 
             bRoom === roomNumber.trim() && 
             bGuest.includes(lastName.trim().toLowerCase());
    });

    if (activeBooking) {
      setCurrentStay(activeBooking);
      
      // Attempt to find their loyalty profile
      const guestName = activeBooking.guestName || activeBooking.guest || "Guest";
      const namePart = guestName.split(' (')[0];
      const profile = savedGuests.find(g => g.name === namePart);
      setGuestProfile(profile || { tier: 'Member' }); 
      
      setIsAuthenticated(true);
    } else {
      setError("No active reservation found. Please check your room number and last name.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentStay(null);
    setGuestProfile(null);
    setRoomNumber('');
    setLastName('');
  };

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background design elements */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl"></div>
        
        <div className="w-full max-w-sm bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-2xl relative z-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <KeyRound className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center mb-2">LUXPMS Guest Portal</h2>
          <p className="text-slate-300 text-sm text-center mb-8">Enter your details to access your digital room key and hotel services.</p>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wide">Room Number</label>
              <input 
                type="text" 
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 101"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wide">Last Name</label>
              <input 
                type="text" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Smith"
                required
              />
            </div>

            {error && <p className="text-xs text-rose-400 font-medium text-center bg-rose-500/10 py-2 rounded-lg border border-rose-500/20">{error}</p>}

            <button type="submit" className="w-full py-3.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-blue-700 transition-colors mt-2">
              Access My Stay
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD SCREEN ---
  const displayGuestName = (currentStay.guestName || currentStay.guest || "Guest").split(' (')[0];
  const displayRoom = currentStay.roomNumber || currentStay.room || "N/A";
  const displayCheckout = currentStay.checkOut || (currentStay.stayDates ? currentStay.stayDates.split(' to ')[1] : 'N/A');

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-slate-50 min-h-screen relative shadow-2xl overflow-hidden flex flex-col">
        
        <div className="bg-[#1a1a2e] text-white p-6 pb-8 rounded-b-[2rem] shadow-lg shrink-0 relative">
          <button onClick={handleLogout} className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <LogOut className="w-4 h-4 text-white" />
          </button>

          <div className="mb-6 mt-2">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Welcome back,</p>
            <h1 className="text-2xl font-bold pr-12 line-clamp-1">{displayGuestName}</h1>
            {guestProfile && (
              <span className="inline-flex items-center mt-2 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-bold tracking-wide uppercase">
                <Award className="w-3 h-3 mr-1.5 text-amber-400" />
                {guestProfile.tier}
              </span>
            )}
          </div>
          
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex justify-between items-center">
            <div>
              <p className="text-white/60 text-xs font-medium mb-0.5">Room</p>
              <p className="text-2xl font-black">{displayRoom}</p>
            </div>
            <div className="h-10 w-px bg-white/20"></div>
            <div className="text-right">
              <p className="text-white/60 text-xs font-medium mb-0.5">Checkout Date</p>
              <p className="text-sm font-bold">{displayCheckout}</p>
              <p className="text-[10px] text-white/50 mt-0.5">11:00 AM</p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">My Services</h3>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => navigate('/guest-portal/food')} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:scale-95 group">
              <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 mb-3 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <ChefHat className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Order Food</h4>
              <p className="text-[10px] text-slate-500 mt-1">In-room dining</p>
            </button>
            <button className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:scale-95 group">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <CalendarClock className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Extend Stay</h4>
              <p className="text-[10px] text-slate-500 mt-1">Modify dates</p>
            </button>
            <button onClick={() => navigate('/guest-portal/requests')} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:scale-95 group">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Front Desk</h4>
              <p className="text-[10px] text-slate-500 mt-1">Request items</p>
            </button>
            <button onClick={() => navigate('/guest-portal/bill')} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow active:scale-95 group">
              <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mb-3 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <CreditCard className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">View Bill</h4>
              <p className="text-[10px] text-slate-500 mt-1">Current charges</p>
            </button>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-5 rounded-2xl shadow-md text-white relative overflow-hidden">
            <Award className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5" />
            <h3 className="font-bold text-sm mb-1 relative z-10">Loyalty Rewards</h3>
            <p className="text-xs text-slate-400 relative z-10 mb-4">You are a {guestProfile?.tier || 'Member'}. Enjoy 10% off dining.</p>
            <button className="text-xs font-bold bg-white text-slate-900 px-4 py-2 rounded-full shadow-sm hover:bg-slate-100 relative z-10">
              View Digital Card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
