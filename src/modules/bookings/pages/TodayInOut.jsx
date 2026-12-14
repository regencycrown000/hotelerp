import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, LogOut, BedDouble } from 'lucide-react';
import { useGlobalState } from '../../../context/GlobalStateContext';
import { isoDate } from '../../../store/pmsStore';
import { stayOf } from '../../reports/reportData';
import { DataTable, Field, PageHeader, Panel, inputCls } from '../../../components/ui/FormKit';

// Bookings → Today Check (In-Out): arrivals, departures and in-house guests for one day.
export default function TodayInOut() {
  const navigate = useNavigate();
  const { bookings } = useGlobalState();
  const [day, setDay] = useState(isoDate(new Date()));

  const live = bookings.filter((b) => !['Cancelled', 'No-Show'].includes(b.status)).map((b) => ({ ...b, ...stayOf(b) }));
  const arrivals = live.filter((b) => b.checkIn === day);
  const departures = live.filter((b) => b.checkOut === day);
  const inHouse = live.filter((b) => b.checkIn && b.checkOut && b.checkIn < day && day < b.checkOut);

  const columns = (kind) => [
    { key: 'id', label: 'Booking', render: (b) => <button onClick={() => navigate(`/reservations/${b.id}`)} className="font-bold text-[#000082] hover:underline">{b.id}</button> },
    { key: 'guestName', label: 'Guest' },
    { key: 'room', label: 'Room', render: (b) => `${b.roomNumber || b.room || 'Unassigned'}${b.roomType ? ` · ${b.roomType}` : ''}` },
    { key: 'stay', label: 'Stay', render: (b) => `${b.checkIn} → ${b.checkOut}` },
    { key: 'status', label: 'Status' },
    { key: 'paymentStatus', label: 'Payment', render: (b) => b.paymentStatus || '—' },
    {
      key: 'act', label: '', render: (b) => {
        if (kind === 'in' && b.status !== 'Checked-In' && b.status !== 'Checked-Out') return <button onClick={() => navigate('/check-in')} className="px-2.5 py-1 bg-emerald-500 text-white rounded text-xs font-bold">Check in</button>;
        if (kind === 'out' && b.status === 'Checked-In') return <button onClick={() => navigate('/check-out')} className="px-2.5 py-1 bg-rose-500 text-white rounded text-xs font-bold">Check out</button>;
        return null;
      },
    },
  ];

  const Count = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}><Icon className="w-5 h-5" /></div>
      <div><p className="text-xs font-bold text-slate-500 uppercase">{label}</p><p className="text-2xl font-black text-slate-900">{value}</p></div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Today Check (In-Out)"
        subtitle="Arrivals, departures and in-house guests in one view."
        actions={<Field label="Date"><input type="date" className={inputCls} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></Field>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Count icon={LogIn} label="Arrivals" value={arrivals.length} color="bg-emerald-50 text-emerald-600" />
        <Count icon={LogOut} label="Departures" value={departures.length} color="bg-rose-50 text-rose-600" />
        <Count icon={BedDouble} label="In-house" value={inHouse.length} color="bg-blue-50 text-blue-600" />
      </div>
      <Panel title={`Check-ins (${arrivals.length})`}><DataTable rows={arrivals} columns={columns('in')} empty="No arrivals on this date." /></Panel>
      <Panel title={`Check-outs (${departures.length})`}><DataTable rows={departures} columns={columns('out')} empty="No departures on this date." /></Panel>
      <Panel title={`In-house (${inHouse.length})`}><DataTable rows={inHouse} columns={columns('stay')} empty="No in-house guests." /></Panel>
    </div>
  );
}
