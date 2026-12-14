import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download, FileText, ChevronDown, Eye, Send, ClipboardList, History,
  Upload, Trash2, Edit, LogOut, Printer, X, CheckSquare, Link2
} from 'lucide-react';
import {
  BOOKING_STATUSES, PAYMENT_TYPES, defaultHkLabel, isoDate, useActiveProperty, usePms, withHkStatus
} from '../../../store/pmsStore';
import { downloadCsv, stayOf, toCsv } from '../../reports/reportData';

const STATUS_BADGE = {
  Confirmed: { code: 'CNF', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Modified: { code: 'MOD', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  Cancelled: { code: 'CXL', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  'Booking On Hold': { code: 'HOLD', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  Pending: { code: 'HOLD', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  'Checked-In': { code: 'CK-IN', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  'Checked-Out': { code: 'CK-OT', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
  Unpaid: { code: 'UNPD', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  'No-Show': { code: 'NO-SH', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  Suspense: { code: 'SUSP', cls: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' },
};

const CHANNELS_ALL = ['All', 'Front Desk', 'Booking Engine', 'Agoda', 'Goibibo/MMT', 'Expedia', 'Booking.com', 'Desiya', 'Web Check-in', 'Direct'];
const RATE_PLANS_ALL = ['All', 'EP', 'CP', 'MAP', 'AP', 'Other'];

export default function BookingReport() {
  const navigate = useNavigate();
  const { property } = useActiveProperty();
  const [bookings, setBookings] = usePms('bookings');
  const [rooms, setRooms] = usePms('rooms');
  const [roomTypes] = usePms('roomTypes');
  const [, setWhatsappLogs] = usePms('whatsappLogs');

  const today = new Date();
  const firstDay = isoDate(new Date(today.getFullYear(), today.getMonth(), 1));
  const lastDay = isoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0));

  const [filters, setFilters] = useState({
    dateType: 'Booking Date',
    from: firstDay,
    to: lastDay,
    category: 'All',
    ratePlan: 'All',
    guestQuery: '',
    bookingId: '',
    status: 'All',
    payType: 'All',
    bookedBy: '',
    channel: 'All',
    invoiceNo: '',
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [showDownloads, setShowDownloads] = useState(false);
  const [modal, setModal] = useState(null); // { type: 'voucher'|'checkin'|'logs'|'docs'|'edit', booking }
  const [editDraft, setEditDraft] = useState(null);

  const roomLabel = (roomNum) => {
    if (!roomNum || roomNum === 'Unassigned') return 'Unassigned';
    const r = rooms.find((x) => x.roomNumber === String(roomNum));
    return r ? defaultHkLabel(r) : String(roomNum);
  };

  const displayId = (b) => {
    if (b.id?.startsWith('FDR') || b.id?.startsWith('OTA')) return b.id;
    const src = (b.source || b.channel || '').toLowerCase();
    const isOta = ['agoda', 'expedia', 'goibibo', 'mmt', 'booking.com', 'desiya', 'airbnb'].some((k) => src.includes(k));
    return isOta ? `OTA-${b.id}` : `FDR-${b.id}`;
  };

  const filteredData = useMemo(() => {
    return bookings.filter((b) => {
      const { checkIn, checkOut } = stayOf(b);
      const bookedOn = b.bookedOn || checkIn || '';
      if (filters.from && filters.to) {
        if (filters.dateType === 'Booking Date' && (bookedOn < filters.from || bookedOn > filters.to)) return false;
        if (filters.dateType === 'Check In' && (checkIn < filters.from || checkIn > filters.to)) return false;
        if (filters.dateType === 'Check Out' && (checkOut < filters.from || checkOut > filters.to)) return false;
        if (filters.dateType === 'Stay Date' && (!checkIn || !checkOut || checkOut <= filters.from || checkIn > filters.to)) return false;
      }
      if (filters.category !== 'All' && b.roomType !== filters.category) return false;
      if (filters.ratePlan !== 'All') {
        const plan = b.mealPlan || 'EP';
        if (filters.ratePlan === 'Other' ? ['EP', 'CP', 'MAP', 'AP'].includes(plan) : plan !== filters.ratePlan) return false;
      }
      if (filters.guestQuery) {
        const q = filters.guestQuery.toLowerCase();
        const hay = `${b.guestName || b.guest || ''} ${b.guestEmail || ''} ${b.guestPhone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.bookingId && !(b.id || '').toLowerCase().includes(filters.bookingId.toLowerCase())) return false;
      if (filters.status !== 'All' && b.status !== filters.status) return false;
      if (filters.payType !== 'All' && (b.paymentType || b.paymentStatus || 'Pay at Hotel') !== filters.payType) return false;
      if (filters.bookedBy && !(b.bookedBy || '').toLowerCase().includes(filters.bookedBy.toLowerCase())) return false;
      if (filters.channel !== 'All' && (b.source || b.channel || 'Front Desk') !== filters.channel) return false;
      if (filters.invoiceNo && !(b.invoiceNo || '').toLowerCase().includes(filters.invoiceNo.toLowerCase())) return false;
      return true;
    });
  }, [bookings, filters]);

  const totalRevenue = filteredData.reduce((s, b) => s + Number(b.total || 0), 0);
  const totalTax = filteredData.reduce((s, b) => s + Number(b.tax ?? Math.round(Number(b.total || 0) * 0.12 / 1.12)), 0);

  const appendLog = (b, message) => ({
    ...b,
    logs: [{ at: new Date().toISOString(), message }, ...(b.logs || [])],
  });

  // Same as the front-desk check-out: the guest's room becomes Available and Dirty for housekeeping.
  const markRoomsDirty = (list) => {
    const nums = new Set(list.map((b) => String(b.roomNumber || b.room || '')).filter((n) => n && n !== 'Unassigned'));
    if (!nums.size) return;
    setRooms((prev) => prev.map((r) => (nums.has(String(r.roomNumber)) ? { ...withHkStatus(r, 'Dirty'), status: 'Available' } : r)));
  };

  const handleBulkCheckOut = () => {
    if (!selectedIds.length) return alert('Select at least one booking.');
    markRoomsDirty(bookings.filter((b) => selectedIds.includes(b.id) && b.status !== 'Checked-Out'));
    setBookings((prev) =>
      prev.map((b) => (selectedIds.includes(b.id) ? appendLog({ ...b, status: 'Checked-Out' }, 'Bulk checked out') : b))
    );
    setSelectedIds([]);
  };

  const handleCheckOutOne = (b) => {
    if (b.status !== 'Checked-Out') markRoomsDirty([b]);
    setBookings((prev) => prev.map((x) => (x.id === b.id ? appendLog({ ...x, status: 'Checked-Out' }, 'Checked out from Booking Report') : x)));
  };

  const webCheckInLink = (b) => `${window.location.origin}${window.location.pathname}#/web-checkin?b=${encodeURIComponent(b.id)}`;
  const copyWebCheckIn = (b) => {
    navigator.clipboard?.writeText(webCheckInLink(b));
    alert(`Web check-in link for ${displayId(b)} copied. The guest also needs the mobile number on the booking.`);
  };

  // Opens WhatsApp with the voucher text so staff can send it; nothing is sent automatically.
  const handleResendVoucher = (b) => {
    const phone = String(b.guestPhone || b.phone || '').replace(/\D/g, '');
    const { checkIn, checkOut } = stayOf(b);
    const text = [
      `Booking voucher - ${property?.name || ''}`,
      `Booking ID: ${b.id}`,
      `Guest: ${b.guestName || b.guest || ''}`,
      `Check-in: ${checkIn || '-'}  Check-out: ${checkOut || '-'}`,
      `Room: ${roomLabel(b.roomNumber || b.room)}${b.roomType ? ` (${b.roomType})` : ''}`,
      `Total: Rs ${Number(b.total || 0).toLocaleString('en-IN')}`,
      `Web check-in: ${webCheckInLink(b)}`,
    ].join('\n');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    setWhatsappLogs((prev) => [
      {
        id: `WA-${Date.now()}`,
        timestamp: new Date().toISOString(),
        guestName: b.guestName || b.guest || 'Guest',
        type: 'voucher_resend',
        message: `Voucher opened in WhatsApp for ${displayId(b)} at ${property?.name}`,
      },
      ...prev,
    ]);
    setBookings((prev) => prev.map((x) => (x.id === b.id ? appendLog(x, 'Voucher opened in WhatsApp to send') : x)));
  };

  // Documents live inside the booking, which the server caps at ~900 KB, so photos are
  // shrunk to a small JPEG and other files must already be small.
  const handleDocUpload = (b, file) => {
    if (!file) return;
    const save = (url) => {
      const used = (b.documents || []).reduce((n, d) => n + (d.url?.length || 0), 0);
      if (used + url.length > 600 * 1024) return alert('This booking already has too many documents. Remove one first.');
      const doc = { id: `DOC-${Date.now()}`, name: file.name, url, uploadedAt: new Date().toISOString() };
      const updated = appendLog({ ...b, documents: [...(b.documents || []), doc] }, `Document uploaded: ${file.name}`);
      setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
      setModal({ type: 'docs', booking: updated });
    };
    const reader = new FileReader();
    reader.onload = () => {
      if (!file.type.startsWith('image/')) {
        if (file.size > 200 * 1024) return alert('PDFs and other files must be under 200 KB. Upload a photo instead; photos are shrunk automatically.');
        return save(reader.result);
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        let q = 0.7;
        let url = canvas.toDataURL('image/jpeg', q);
        while (url.length > 250 * 1024 && q > 0.35) { q -= 0.1; url = canvas.toDataURL('image/jpeg', q); }
        if (url.length > 250 * 1024) return alert('This photo is too large even after shrinking.');
        save(url);
      };
      img.onerror = () => alert('Could not read this image.');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleDocRemove = (b, docId) => {
    const updated = appendLog({ ...b, documents: (b.documents || []).filter((d) => d.id !== docId) }, 'Guest document removed');
    setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
    setModal({ type: 'docs', booking: updated });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const updated = appendLog(editDraft, 'Booking edited from Booking Report');
    setBookings((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    setModal(null);
  };

  const slug = (property?.code || 'hotel').toLowerCase();

  const runDownload = (kind) => {
    setShowDownloads(false);
    const rows = kind === 'invoices'
      ? filteredData.filter((b) => b.status === 'Checked-Out')
      : filteredData;
    const cols = kind === 'gst'
      ? [
          { key: 'hotel', label: 'Hotel', csv: () => property?.name },
          { key: 'id', label: 'Booking ID', csv: displayId },
          { key: 'invoiceNo', label: 'Invoice No', csv: (b) => b.invoiceNo || `INV-${b.id}` },
          { key: 'guestName', label: 'Guest', csv: (b) => b.guestName || b.guest },
          { key: 'gstin', label: 'Hotel GSTIN', csv: () => property?.gstin || '' },
          { key: 'taxable', label: 'Taxable Value', csv: (b) => Math.round(Number(b.total || 0) / 1.12) },
          { key: 'cgst', label: 'CGST (6%)', csv: (b) => Math.round((Number(b.total || 0) - Number(b.total || 0) / 1.12) / 2) },
          { key: 'sgst', label: 'SGST (6%)', csv: (b) => Math.round((Number(b.total || 0) - Number(b.total || 0) / 1.12) / 2) },
          { key: 'total', label: 'Grand Total', csv: (b) => Number(b.total || 0) },
        ]
      : kind === 'folio'
      ? [
          { key: 'hotel', label: 'Hotel', csv: () => property?.name },
          { key: 'id', label: 'Booking ID', csv: displayId },
          { key: 'guestName', label: 'Guest', csv: (b) => b.guestName || b.guest },
          { key: 'payType', label: 'Payment Type', csv: (b) => b.paymentType || 'Pay at Hotel' },
          { key: 'paymentStatus', label: 'Payment Status', csv: (b) => b.paymentStatus || 'Unpaid' },
          { key: 'total', label: 'Total', csv: (b) => Number(b.total || 0) },
        ]
      : [
          { key: 'hotel', label: 'Hotel', csv: () => property?.name },
          { key: 'id', label: 'Booking ID', csv: displayId },
          { key: 'source', label: 'Source', csv: (b) => b.source || b.channel || 'Front Desk' },
          { key: 'bookedOn', label: 'Date', csv: (b) => b.bookedOn || stayOf(b).checkIn },
          { key: 'guestName', label: 'Guest Name', csv: (b) => b.guestName || b.guest },
          { key: 'checkIn', label: 'Check In', csv: (b) => stayOf(b).checkIn },
          { key: 'checkOut', label: 'Check Out', csv: (b) => stayOf(b).checkOut },
          { key: 'roomType', label: 'Category', csv: (b) => `${b.roomType || ''} (${b.roomCount || 1})` },
          { key: 'commission', label: 'Commission', csv: (b) => Number(b.commission || 0) },
          { key: 'tax', label: 'Tax', csv: (b) => Number(b.tax ?? Math.round(Number(b.total || 0) * 0.12 / 1.12)) },
          { key: 'total', label: 'Total', csv: (b) => Number(b.total || 0) },
          { key: 'payType', label: 'Pay Type', csv: (b) => b.paymentType || 'Pay at Hotel' },
          { key: 'room', label: 'Room Assigned', csv: (b) => roomLabel(b.roomNumber || b.room) },
          { key: 'status', label: 'Status', csv: (b) => b.status },
        ];
    downloadCsv(`${slug}-${kind}-${filters.from}-to-${filters.to}.csv`, toCsv(cols, rows));
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{property?.name} – Booking Report</h1>
          <p className="text-sm text-slate-500 mt-1">Full reservation ledger with unrestricted date ranges, vouchers, and GST/Folio exports.</p>
        </div>
        <div className="flex items-center gap-2 relative">
          {selectedIds.length > 0 && (
            <button onClick={handleBulkCheckOut} className="flex items-center px-3 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700">
              <CheckSquare className="w-4 h-4 mr-1.5" /> Bulk Check-Out ({selectedIds.length})
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDownloads((v) => !v)}
              className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-sm font-bold hover:bg-blue-900 shadow-sm"
            >
              <Download className="w-4 h-4 mr-2" /> Downloads <ChevronDown className="w-4 h-4 ml-1.5" />
            </button>
            {showDownloads && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 z-30 py-1 text-sm">
                <button onClick={() => runDownload('bookings')} className="w-full text-left px-4 py-2 hover:bg-slate-50">Export Bookings</button>
                <button onClick={() => runDownload('invoices')} className="w-full text-left px-4 py-2 hover:bg-slate-50">Checked Out Invoices</button>
                <button onClick={() => runDownload('account-bookings')} className="w-full text-left px-4 py-2 hover:bg-slate-50">Account Booking Export</button>
                <button onClick={() => runDownload('gst')} className="w-full text-left px-4 py-2 hover:bg-slate-50">Bookings GST Report</button>
                <button onClick={() => runDownload('folio')} className="w-full text-left px-4 py-2 hover:bg-slate-50">Payment Folio Report</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Date Type</label>
          <select value={filters.dateType} onChange={(e) => setFilters({ ...filters, dateType: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            <option>Booking Date</option>
            <option>Stay Date</option>
            <option>Check In</option>
            <option>Check Out</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">From</label>
          <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">To</label>
          <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Room Category</label>
          <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            <option value="All">All Categories</option>
            {roomTypes.map((t) => <option key={t.id} value={t.categoryName}>{t.categoryName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Rate Plan</label>
          <select value={filters.ratePlan} onChange={(e) => setFilters({ ...filters, ratePlan: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            {RATE_PLANS_ALL.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            <option value="All">All Statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Type</label>
          <select value={filters.payType} onChange={(e) => setFilters({ ...filters, payType: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            <option value="All">All Pay Types</option>
            {PAYMENT_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Channel</label>
          <select value={filters.channel} onChange={(e) => setFilters({ ...filters, channel: e.target.value })} className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs">
            {CHANNELS_ALL.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Guest Name / Email / Mobile</label>
          <input value={filters.guestQuery} onChange={(e) => setFilters({ ...filters, guestQuery: e.target.value })} placeholder="Search guest..." className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Booking ID</label>
          <input value={filters.bookingId} onChange={(e) => setFilters({ ...filters, bookingId: e.target.value })} placeholder="FDR / OTA..." className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Booked By User</label>
          <input value={filters.bookedBy} onChange={(e) => setFilters({ ...filters, bookedBy: e.target.value })} placeholder="Staff name..." className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Invoice No</label>
          <input value={filters.invoiceNo} onChange={(e) => setFilters({ ...filters, invoiceNo: e.target.value })} placeholder="INV-..." className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Matching Bookings</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{filteredData.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Estimated Tax (GST)</div>
          <div className="text-2xl font-black text-slate-900 mt-1">₹{totalTax.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Booking Value</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">₹{totalRevenue.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        {filteredData.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">No bookings found for the selected filters.</div>
        ) : (
          <table className="min-w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <tr>
                <th className="p-3"><input type="checkbox" checked={selectedIds.length === filteredData.length && filteredData.length > 0} onChange={(e) => setSelectedIds(e.target.checked ? filteredData.map((b) => b.id) : [])} /></th>
                <th className="p-3 font-bold">Booking ID</th>
                <th className="p-3 font-bold">Source</th>
                <th className="p-3 font-bold">Date</th>
                <th className="p-3 font-bold">Guest</th>
                <th className="p-3 font-bold">Check In</th>
                <th className="p-3 font-bold">Check Out</th>
                <th className="p-3 font-bold">Category</th>
                <th className="p-3 font-bold text-right">Comm.</th>
                <th className="p-3 font-bold text-right">Tax</th>
                <th className="p-3 font-bold text-right">Total</th>
                <th className="p-3 font-bold">Pay Type</th>
                <th className="p-3 font-bold">Room Assigned</th>
                <th className="p-3 font-bold">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((b) => {
                const { checkIn, checkOut } = stayOf(b);
                const badge = STATUS_BADGE[b.status] || { code: b.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                const tax = Number(b.tax ?? Math.round(Number(b.total || 0) * 0.12 / 1.12));
                return (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-3"><input type="checkbox" checked={selectedIds.includes(b.id)} onChange={(e) => setSelectedIds(e.target.checked ? [...selectedIds, b.id] : selectedIds.filter((x) => x !== b.id))} /></td>
                    <td className="p-3 font-mono font-bold text-[#000082]">{displayId(b)}{b.webCheckIn && <span title="Guest completed web check-in" className="ml-1 px-1 rounded bg-emerald-100 text-emerald-700 text-[9px] font-sans">WEB</span>}</td>
                    <td className="p-3">{b.source || b.channel || 'Front Desk'}</td>
                    <td className="p-3 whitespace-nowrap">{b.bookedOn || checkIn || '—'}</td>
                    <td className="p-3 font-bold text-slate-900">{b.guestName || b.guest || 'Guest'}</td>
                    <td className="p-3 whitespace-nowrap">{checkIn || '—'}</td>
                    <td className="p-3 whitespace-nowrap">{checkOut || '—'}</td>
                    <td className="p-3">{b.roomType || '—'} ({b.roomCount || 1})</td>
                    <td className="p-3 text-right">₹{Number(b.commission || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right">₹{tax.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold">₹{Number(b.total || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3">{b.paymentType || 'Pay at Hotel'}</td>
                    <td className="p-3">{roomLabel(b.roomNumber || b.room)}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>{badge.code}</span></td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button title="View/Download Voucher" onClick={() => setModal({ type: 'voucher', booking: b })} className="p-1 hover:bg-slate-100 rounded text-slate-600"><FileText className="w-3.5 h-3.5" /></button>
                        <button title="Send Voucher on WhatsApp" onClick={() => handleResendVoucher(b)} className="p-1 hover:bg-slate-100 rounded text-emerald-600"><Send className="w-3.5 h-3.5" /></button>
                        <button title="Copy Web Check-in Link" onClick={() => copyWebCheckIn(b)} className="p-1 hover:bg-slate-100 rounded text-indigo-600"><Link2 className="w-3.5 h-3.5" /></button>
                        <button title="View Check-in Form" onClick={() => setModal({ type: 'checkin', booking: b })} className="p-1 hover:bg-slate-100 rounded text-indigo-600"><ClipboardList className="w-3.5 h-3.5" /></button>
                        <button title="Booking Detail" onClick={() => navigate(`/reservations/${b.id}`)} className="p-1 hover:bg-slate-100 rounded text-blue-600"><Eye className="w-3.5 h-3.5" /></button>
                        <button title="Booking Logs" onClick={() => setModal({ type: 'logs', booking: b })} className="p-1 hover:bg-slate-100 rounded text-slate-600"><History className="w-3.5 h-3.5" /></button>
                        <button title="Guest Documents" onClick={() => setModal({ type: 'docs', booking: b })} className="p-1 hover:bg-slate-100 rounded text-amber-600"><Upload className="w-3.5 h-3.5" /></button>
                        <button title="Edit Booking" onClick={() => { setEditDraft({ ...b }); setModal({ type: 'edit', booking: b }); }} className="p-1 hover:bg-slate-100 rounded text-slate-700"><Edit className="w-3.5 h-3.5" /></button>
                        {b.status !== 'Checked-Out' && (
                          <button title="Check-Out" onClick={() => handleCheckOutOne(b)} className="p-1 hover:bg-rose-50 rounded text-rose-600"><LogOut className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {modal.type === 'voucher' && `Booking Voucher · ${displayId(modal.booking)}`}
                {modal.type === 'checkin' && `Guest Check-In Form · ${displayId(modal.booking)}`}
                {modal.type === 'logs' && `Booking Logs · ${displayId(modal.booking)}`}
                {modal.type === 'docs' && `Guest Documents · ${modal.booking.guestName || modal.booking.guest}`}
                {modal.type === 'edit' && `Edit Booking · ${displayId(modal.booking)}`}
              </h3>
              <button onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>

            {(modal.type === 'voucher' || modal.type === 'checkin') && (
              <div className="p-6 space-y-4 text-sm">
                <div className="border-b pb-3 flex justify-between">
                  <div>
                    <div className="text-lg font-black text-[#000082]">{property?.name}</div>
                    <div className="text-xs text-slate-500">{[property?.address, property?.city, property?.state].filter(Boolean).join(', ')}</div>
                    {property?.gstin && <div className="text-xs text-slate-500">GSTIN: {property.gstin}</div>}
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>Check-in: {property?.checkInTime || '12:00'}</div>
                    <div>Check-out: {property?.checkOutTime || '11:00'}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><span className="text-slate-400">Guest:</span> <b>{modal.booking.guestName || modal.booking.guest}</b></div>
                  <div><span className="text-slate-400">Booking ID:</span> <b>{displayId(modal.booking)}</b></div>
                  <div><span className="text-slate-400">Check In:</span> <b>{stayOf(modal.booking).checkIn}</b></div>
                  <div><span className="text-slate-400">Check Out:</span> <b>{stayOf(modal.booking).checkOut}</b></div>
                  <div><span className="text-slate-400">Room Type:</span> <b>{modal.booking.roomType} ({modal.booking.mealPlan || 'EP'})</b></div>
                  <div><span className="text-slate-400">Room Assigned:</span> <b>{roomLabel(modal.booking.roomNumber || modal.booking.room)}</b></div>
                  <div><span className="text-slate-400">Pay Type:</span> <b>{modal.booking.paymentType || 'Pay at Hotel'}</b></div>
                  <div><span className="text-slate-400">Total Amount:</span> <b>₹{Number(modal.booking.total || 0).toLocaleString('en-IN')}</b></div>
                </div>
                {modal.type === 'checkin' && modal.booking.webCheckIn && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 grid grid-cols-2 gap-2">
                    <div className="col-span-2 font-bold">Guest completed web check-in on {new Date(modal.booking.webCheckIn.completedAt).toLocaleString('en-IN')}</div>
                    <div>Arrival time: <b>{modal.booking.webCheckIn.eta || '-'}</b></div>
                    <div>ID: <b>{[modal.booking.webCheckIn.idType, modal.booking.webCheckIn.idNumber].filter(Boolean).join(' ') || '-'}</b></div>
                  </div>
                )}
                {modal.type === 'checkin' && (
                  <div className="pt-4 border-t grid grid-cols-2 gap-6 text-xs text-slate-500">
                    <div className="border-t border-slate-300 pt-2 mt-6">Guest Signature</div>
                    <div className="border-t border-slate-300 pt-2 mt-6">Front Desk Signature</div>
                  </div>
                )}
                <div className="flex justify-end pt-3">
                  <button onClick={() => window.print()} className="flex items-center px-4 py-2 bg-[#000082] text-white rounded-lg text-xs font-bold"><Printer className="w-3.5 h-3.5 mr-1.5" /> Print / Save PDF</button>
                </div>
              </div>
            )}

            {modal.type === 'logs' && (
              <div className="p-6 space-y-2 text-xs">
                {!(modal.booking.logs || []).length && <p className="text-slate-400">No activity logs recorded for this booking yet.</p>}
                {(modal.booking.logs || []).map((l, i) => (
                  <div key={i} className="p-2.5 bg-slate-50 rounded border border-slate-100 flex justify-between">
                    <span className="font-medium text-slate-800">{l.message}</span>
                    <span className="text-slate-400">{new Date(l.at).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            )}

            {modal.type === 'docs' && (
              <div className="p-6 space-y-4 text-sm">
                <input type="file" onChange={(e) => handleDocUpload(modal.booking, e.target.files[0])} className="text-xs" />
                <div className="space-y-2">
                  {!(modal.booking.documents || []).length && <p className="text-xs text-slate-400">No documents uploaded.</p>}
                  {(modal.booking.documents || []).map((d) => (
                    <div key={d.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded border border-slate-200 text-xs">
                      <a href={d.url} download={d.name} className="font-bold text-[#000082] hover:underline">{d.name}</a>
                      <button onClick={() => handleDocRemove(modal.booking, d.id)} className="text-rose-600 hover:underline inline-flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modal.type === 'edit' && editDraft && (
              <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Status</label>
                    <select value={editDraft.status} onChange={(e) => setEditDraft({ ...editDraft, status: e.target.value })} className="w-full border rounded px-2.5 py-2">
                      {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Payment Type</label>
                    <select value={editDraft.paymentType || 'Pay at Hotel'} onChange={(e) => setEditDraft({ ...editDraft, paymentType: e.target.value })} className="w-full border rounded px-2.5 py-2">
                      {PAYMENT_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Room Assigned</label>
                    <select value={editDraft.roomNumber || editDraft.room || 'Unassigned'} onChange={(e) => setEditDraft({ ...editDraft, roomNumber: e.target.value })} className="w-full border rounded px-2.5 py-2">
                      <option value="Unassigned">Unassigned</option>
                      {rooms.map((r) => <option key={r.id} value={r.roomNumber}>{defaultHkLabel(r)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Total (₹)</label>
                    <input type="number" value={editDraft.total || 0} onChange={(e) => setEditDraft({ ...editDraft, total: Number(e.target.value) })} className="w-full border rounded px-2.5 py-2" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 border rounded font-bold text-slate-600">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-[#000082] text-white rounded font-bold">Save Changes</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
