import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import apiClient from '../../../services/apiClient';

// Public page for guests (no login). The server checks the booking ID against the mobile
// number on the booking and saves the arrival time and ID details to the booking.
export default function WebCheckIn() {
  const [params] = useSearchParams();
  const [bookingId, setBookingId] = useState(params.get('b') || '');
  const [mobile, setMobile] = useState('');
  const [eta, setEta] = useState('14:00');
  const [idType, setIdType] = useState('Aadhaar');
  const [idNumber, setIdNumber] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hotel, setHotel] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await apiClient.post('/public/web-checkin', { bookingId, mobile, eta, idType, idNumber });
      setHotel(data.hotel || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the hotel system. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-[#000082] flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">{hotel || 'Web Check-In'}</h1>
            <p className="text-xs text-slate-500">Check in online before you arrive</p>
          </div>
        </div>

        {hotel !== null ? (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="font-bold text-emerald-900">Web check-in complete</h2>
            <p className="text-xs text-emerald-700">
              {hotel ? `${hotel} has` : 'The hotel has'} your arrival time and ID details. Please bring the original ID with you.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Booking ID *</label>
              <input required value={bookingId} onChange={(e) => setBookingId(e.target.value)} placeholder="As shown on your booking voucher" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Mobile number used for the booking *</label>
              <input required inputMode="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 ..." className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Arrival time</label>
                <input type="time" value={eta} onChange={(e) => setEta(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ID type</label>
                <select value={idType} onChange={(e) => setIdType(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white">
                  <option>Aadhaar</option>
                  <option>Passport</option>
                  <option>Driving Licence</option>
                  <option>Voter ID</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">ID number</label>
              <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            {error && <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2">{error}</p>}
            <button type="submit" disabled={busy} className="w-full py-3 bg-[#000082] text-white rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} Complete Web Check-In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
