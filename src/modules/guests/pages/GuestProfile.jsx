import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Mail, Phone, MapPin, Calendar, CreditCard, Flag, FileText, CalendarDays, Camera } from 'lucide-react';

export default function GuestProfile() {
  const { id } = useParams();
  const [guest, setGuest] = useState(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    // Try to find the guest in global_guests
    const savedGuests = JSON.parse(localStorage.getItem('global_guests') || '[]');
    const foundGuest = savedGuests.find(g => 
      g.id === id || 
      g.email === id || 
      (g.name && g.name.toLowerCase() === id.toLowerCase()) || 
      (g.firstName && g.lastName && `${g.firstName} ${g.lastName}`.toLowerCase() === id.toLowerCase())
    );
    
    if (foundGuest) {
      setGuest(foundGuest);
    } else {
      // Fallback dummy guest
      setGuest({
        id: id || 'G-1001',
        firstName: 'Unknown',
        lastName: 'Guest',
        email: 'guest@example.com',
        phone: '+1 234 567 890',
        loyaltyTier: 'Silver',
        totalStays: 0,
        lifetimeValue: '0.00',
        lastVisit: 'Never'
      });
    }
  }, [id]);

  if (!guest) return null;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6 bg-[#f8faff] min-h-screen">
      
      {/* Header */}
      <div>
        <Link to="/guests" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Directory
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center">
            <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-2xl border-4 border-white shadow-md shrink-0">
              {guest.name ? guest.name.substring(0, 2).toUpperCase() : (guest.firstName?.charAt(0) || 'G') + (guest.lastName?.charAt(0) || '')}
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{guest.name || `${guest.firstName} ${guest.lastName}`}</h1>
              <p className="text-sm text-slate-500 mt-1 flex items-center font-medium">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-200 text-slate-700 mr-2">
                  {guest.id}
                </span>
                {guest.tier || guest.loyaltyTier || 'Standard'} Member
              </p>
            </div>
          </div>
          <button className="flex items-center px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors">
            <Edit className="w-4 h-4 mr-2 text-slate-400" /> Edit Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="space-y-6">
          
          {/* Identity & Demographics */}
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-50 pb-3">Identity & Demographics</h3>
            
            <div className="space-y-5">
              <div className="flex items-start">
                <CalendarDays className="w-5 h-5 text-indigo-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Date of Birth</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.dob || 'Not provided'}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Flag className="w-5 h-5 text-indigo-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Nationality</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.nationality || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-start">
                <FileText className="w-5 h-5 text-indigo-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">ID Document ({guest.idType || 'ID'})</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.idNumber || 'Not provided'}</p>
                </div>
              </div>

              {/* ID Photo Thumbnail */}
              {(guest.idFileName || guest.idPhoto) && (
                <div className="mt-4 pt-4 border-t border-slate-50">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2">Uploaded ID Document</p>
                  <div 
                    className="relative group overflow-hidden rounded-lg border border-slate-200 cursor-pointer"
                    onClick={() => setIsLightboxOpen(true)}
                  >
                    <img 
                      src={guest.idPhoto || 'https://images.unsplash.com/photo-1634224143538-ce0221abf732?q=80&w=2002&auto=format&fit=crop'} 
                      alt="ID Document" 
                      className="w-full h-32 object-cover bg-slate-50 transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                      <span className="text-white text-xs font-bold ml-2">View {guest.idFileName || 'Document'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-50 pb-3">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <Mail className="w-4 h-4 text-slate-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Email Address</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.email || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <Phone className="w-4 h-4 text-slate-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Phone Number</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.phone || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 mr-3 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Address</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{guest.address || 'Address not provided'}</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Value & Statistics */}
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-50 pb-3">Value & Statistics</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Stays</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{guest.totalStays || 0}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Lifetime Value</p>
                <p className="text-2xl font-black text-slate-900 mt-1">₹{guest.lifetimeValue || '0.00'}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Last Visit</p>
                <p className="text-sm font-bold text-slate-900 mt-2 flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 mr-1.5" />
                  {guest.lastVisit || 'Never'}
                </p>
              </div>
            </div>
          </div>

          {/* Stay History */}
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-900 text-sm">Recent Stays</h3>
              <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">View All History</button>
            </div>
            
            <div className="p-6 text-center text-slate-500 font-medium text-sm">
              <p>Stay history will appear here once bookings are completed.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200 p-4 sm:p-8"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="absolute top-6 right-6 z-10">
            <button 
              onClick={() => setIsLightboxOpen(false)}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <img 
            src={guest.idPhoto || 'https://images.unsplash.com/photo-1634224143538-ce0221abf732?q=80&w=2002&auto=format&fit=crop'} 
            alt="Full ID Document" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

    </div>
  );
}

