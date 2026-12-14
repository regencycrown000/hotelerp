import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import apiClient from '../../../services/apiClient';

// Public widgets for a hotel's own website (no login), embedded with an iframe:
//   #/widget/search?hotel=CODE  date search with prices and free rooms per category
//   #/widget/rates?hotel=CODE   tonight's rate per category
const iso = (d) => d.toISOString().slice(0, 10);
const plusDays = (s, n) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const money = (n, cur = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0);

export default function HotelWidget({ mode = 'search' }) {
  const [params] = useSearchParams();
  const hotelCode = params.get('hotel') || '';
  const today = iso(new Date());
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(plusDays(today, 1));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async (f = from, t = to) => {
    setBusy(true);
    setError('');
    try {
      const res = await apiClient.get('/public/rates', { params: { hotel: hotelCode, from: f, to: t } });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Rates are not available right now.');
      setData(null);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { load(today, plusDays(today, 1)); }, [hotelCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = data?.hotel?.currency || 'INR';
  const contact = data?.hotel?.phone
    ? `tel:${data.hotel.phone.replace(/[^\d+]/g, '')}`
    : data?.hotel?.email ? `mailto:${data.hotel.email}?subject=${encodeURIComponent(`Booking enquiry ${from} to ${to}`)}` : '';

  if (mode === 'rates') {
    return (
      <div className="p-4 font-sans bg-white min-h-screen">
        <h2 className="text-base font-bold text-slate-900">{data?.hotel?.name || 'Our rates'}</h2>
        <p className="text-xs text-slate-500 mb-3">Tonight's best rate per room</p>
        {busy && <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
          {(data?.categories || []).map((c) => (
            <div key={c.id} className="flex justify-between items-center p-3 text-sm">
              <span className="font-medium text-slate-800">{c.name}</span>
              {c.available ? <span className="font-bold text-[#000082]">{money(c.nightly[0]?.price, cur)}</span> : <span className="text-xs text-slate-400">Sold out</span>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 font-sans bg-white min-h-screen">
      <h2 className="text-base font-bold text-slate-900 mb-3">{data?.hotel?.name || 'Check availability'}</h2>
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end text-sm">
        <label className="text-xs font-bold text-slate-600">Check-in
          <input type="date" min={today} value={from} onChange={(e) => { setFrom(e.target.value); if (to <= e.target.value) setTo(plusDays(e.target.value, 1)); }} className="w-full border border-slate-300 rounded px-2 py-2" />
        </label>
        <label className="text-xs font-bold text-slate-600">Check-out
          <input type="date" min={plusDays(from, 1)} value={to} onChange={(e) => setTo(e.target.value)} className="w-full border border-slate-300 rounded px-2 py-2" />
        </label>
        <button type="submit" disabled={busy} className="flex items-center justify-center gap-1 py-2 bg-[#000082] text-white rounded font-bold disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Search
        </button>
      </form>
      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
      {data && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-slate-500">{data.nights} night{data.nights > 1 ? 's' : ''}, {data.from} to {data.to}</p>
          {data.categories.map((c) => (
            <div key={c.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-lg text-sm">
              <div>
                <div className="font-bold text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500">
                  {c.mealPlan}{c.maxOccupancy ? ` · up to ${c.maxOccupancy} guests` : ''}
                  {c.available && c.roomsLeft <= 3 ? ` · only ${c.roomsLeft} left` : ''}
                  {!c.available && c.minNights > data.nights ? ` · minimum ${c.minNights} nights` : ''}
                </div>
              </div>
              {c.available ? (
                <div className="text-right">
                  <div className="font-black text-[#000082]">{money(c.total, cur)}</div>
                  {contact && <a href={contact} target="_top" className="text-xs font-bold text-emerald-700">Book now</a>}
                </div>
              ) : <span className="text-xs font-bold text-slate-400">Not available</span>}
            </div>
          ))}
          {!data.categories.length && <p className="text-xs text-slate-400">No rooms are listed yet.</p>}
          {!contact && <p className="text-xs text-slate-400">To book, contact the hotel directly.</p>}
        </div>
      )}
    </div>
  );
}
