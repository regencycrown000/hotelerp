import { useState, useEffect } from 'react';
import { ChevronLeft, MessageSquare, Wind, Droplets, Coffee, Clock, BellRing, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function GuestRequests() {
  const navigate = useNavigate();
  const [currentStay, setCurrentStay] = useState(null);
  const [selectedRequests, setSelectedRequests] = useState([]);
  const [customNote, setCustomNote] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    // Identify the active guest
    const savedBookings = JSON.parse(localStorage.getItem('global_bookings') || '[]');
    const activeBooking = savedBookings.find(b => b.status === 'Checked-In');
    if (activeBooking) {
      setCurrentStay(activeBooking);
    }
  }, []);

  const requestOptions = [
    { id: 'req-1', label: 'Fresh Towels', icon: Droplets },
    { id: 'req-2', label: 'Room Cleaning', icon: Wind },
    { id: 'req-3', label: 'Bottled Water', icon: Coffee },
    { id: 'req-4', label: 'Late Checkout', icon: Clock },
  ];

  const toggleRequest = (label) => {
    setSelectedRequests(prev => 
      prev.includes(label) ? prev.filter(item => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = () => {
    if (!currentStay || (selectedRequests.length === 0 && !customNote.trim())) return;

    const newRequest = {
      id: `REQ-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
      room: currentStay.roomNumber || currentStay.room || "N/A",
      guest: (currentStay.guestName || currentStay.guest || "Guest").split(' ')[0],
      items: selectedRequests,
      note: customNote,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Pending'
    };

    const savedRequests = JSON.parse(localStorage.getItem('global_service_requests') || '[]');
    localStorage.setItem('global_service_requests', JSON.stringify([newRequest, ...savedRequests]));

    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-blue-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Request Sent!</h2>
        <p className="text-slate-500 mb-8">Our front desk team has received your request and will attend to Room {currentStay?.roomNumber || currentStay?.room || "N/A"} shortly.</p>
        <button 
          onClick={() => navigate('/guest-portal')}
          className="px-8 py-3.5 bg-[#1a1a2e] text-white rounded-xl font-bold shadow-lg"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center pb-32">
      <div className="w-full max-w-md bg-slate-50 min-h-screen relative shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-[#1a1a2e] text-white p-4 pt-6 pb-8 rounded-b-[2rem] shadow-md shrink-0">
          <div className="flex items-center">
            <button onClick={() => navigate('/guest-portal')} className="p-2 -ml-2 mr-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold flex-1">Front Desk</h1>
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
          </div>
          <p className="text-slate-300 text-sm mt-4 px-2">Tap the items you need, or send a custom message to our team.</p>
        </div>

        <div className="p-6 -mt-4 flex-1">
          {/* Quick Requests */}
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Requests</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {requestOptions.map(option => {
              const isSelected = selectedRequests.includes(option.label);
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => toggleRequest(option.label)}
                  className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${
                    isSelected 
                      ? 'bg-blue-50 border-blue-500 shadow-md scale-[0.98]' 
                      : 'bg-white border-slate-100 shadow-sm hover:shadow-md'
                  }`}
                >
                  <Icon className={`w-6 h-6 mb-2 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className={`text-sm font-bold ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Message */}
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Custom Message</h3>
          <textarea
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="e.g. Please bring an extra blanket..."
            className="w-full h-32 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          ></textarea>
        </div>

        {/* Submit Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-30 flex justify-center">
          <div className="w-full max-w-md">
            <button 
              onClick={handleSubmit}
              disabled={selectedRequests.length === 0 && !customNote.trim()}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all"
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              Send Request
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
