// Report figures computed from the data this app stores in the browser.
import { datesBetween, isoDate, normalizeRoom, read } from '../../store/pmsStore';

const CLOSED = ['Cancelled', 'No-Show'];

export function stayOf(b) {
  const [sIn, sOut] = (b.stayDates || '').split(' to ');
  const checkIn = b.checkIn && b.checkIn !== 'TBD' ? b.checkIn : sIn;
  const checkOut = b.checkOut && b.checkOut !== 'TBD' ? b.checkOut : sOut;
  return { checkIn, checkOut };
}

export function loadAll() {
  return {
    bookings: read('bookings'),
    orders: read('posOrders'),
    rooms: read('rooms').map(normalizeRoom),
    rateLogs: read('rateLogs'),
    inventoryLogs: read('inventoryLogs'),
    activityLogs: read('activityLogs'),
  };
}

export const bookingDate = (b) => b.bookedOn || stayOf(b).checkIn || '';
export const orderDate = (o) => (o.date || o.timestamp || o.createdAt || '').slice(0, 10);

const inRange = (d, from, to) => d && d >= from && d <= to;

// Nights a booking occupies a room on `day`.
export const occupiesNight = (b, day) => {
  const { checkIn, checkOut } = stayOf(b);
  return !CLOSED.includes(b.status) && checkIn && checkOut && checkIn <= day && day < checkOut;
};

export function revenueReport({ bookings, orders }, from, to) {
  const rows = [
    ...bookings.filter((b) => !CLOSED.includes(b.status) && inRange(bookingDate(b), from, to)).map((b) => ({
      id: b.id, date: bookingDate(b), source: 'Room', ref: b.id, party: b.guestName || '—',
      detail: `${b.roomType || ''}${b.roomNumber ? ` · Room ${b.roomNumber}` : ''}`, amount: Number(b.total || 0), status: b.paymentStatus || '—',
    })),
    ...orders.filter((o) => inRange(orderDate(o), from, to)).map((o) => ({
      id: o.id, date: orderDate(o), source: 'POS', ref: o.id, party: o.guestOrRoom || 'Restaurant',
      detail: Array.isArray(o.items) ? `${o.items.length} item(s)` : (o.items || ''), amount: Number(o.total || 0), status: o.method || o.paymentMethod || '—',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const room = rows.filter((r) => r.source === 'Room').reduce((s, r) => s + r.amount, 0);
  const pos = rows.filter((r) => r.source === 'POS').reduce((s, r) => s + r.amount, 0);
  return { rows, totals: { room, pos, total: room + pos } };
}

export function occupancyReport({ bookings, rooms }, from, to) {
  const total = rooms.length;
  const days = datesBetween(from, to);
  const rows = days.map((day) => {
    const occupied = Math.min(total, bookings.filter((b) => occupiesNight(b, day)).length);
    return { id: day, date: day, total, occupied, available: Math.max(0, total - occupied), occ: total ? Math.round((occupied / total) * 100) : 0 };
  });
  const roomNights = rows.reduce((s, r) => s + r.occupied, 0);
  const capacity = total * days.length;
  return { rows, totals: { roomNights, capacity, occ: capacity ? Math.round((roomNights / capacity) * 100) : 0 } };
}

export function bookingAnalytics({ bookings }, from, to) {
  const list = bookings.filter((b) => inRange(bookingDate(b), from, to));
  const group = (keyFn) => {
    const m = {};
    list.forEach((b) => {
      const k = keyFn(b) || 'Unknown';
      m[k] = m[k] || { id: k, key: k, bookings: 0, revenue: 0 };
      m[k].bookings++;
      if (!CLOSED.includes(b.status)) m[k].revenue += Number(b.total || 0);
    });
    return Object.values(m).sort((a, b) => b.bookings - a.bookings);
  };
  return {
    byChannel: group((b) => b.source || b.channel || b.otaName || 'Direct'),
    byRoomType: group((b) => b.roomType),
    byStatus: group((b) => b.status),
    total: list.length,
  };
}

export function paymentReport({ bookings, orders }, from, to) {
  const rows = [
    ...bookings.filter((b) => !CLOSED.includes(b.status) && inRange(bookingDate(b), from, to)).map((b) => ({
      id: b.id, date: bookingDate(b), ref: b.id, party: b.guestName || '—', kind: 'Room booking', amount: Number(b.total || 0), status: b.paymentStatus || 'Unpaid',
    })),
    ...orders.filter((o) => inRange(orderDate(o), from, to)).map((o) => ({
      id: o.id, date: orderDate(o), ref: o.id, party: o.guestOrRoom || 'Restaurant', kind: 'POS order', amount: Number(o.total || 0),
      status: (o.method || o.paymentMethod) === 'Room Charge' ? 'Charged to room' : 'Paid',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const sum = (pred) => rows.filter(pred).reduce((s, r) => s + r.amount, 0);
  return { rows, totals: { paid: sum((r) => /paid/i.test(r.status) && !/unpaid|partial/i.test(r.status)), pending: sum((r) => /unpaid|partial|charged/i.test(r.status)), total: sum(() => true) } };
}

export function logReport(logs, from, to) {
  return logs.filter((l) => {
    const d = (l.at || l.timestamp || '').slice(0, 10);
    return inRange(d, from, to);
  });
}

export function gstReport({ bookings, orders }, from, to) {
  const rows = [
    ...bookings.filter((b) => !CLOSED.includes(b.status) && inRange(bookingDate(b), from, to)).map((b) => {
      const total = Number(b.total || 0);
      const taxable = Math.round(total / 1.12);
      const tax = total - taxable;
      return {
        id: b.id,
        date: bookingDate(b),
        invoiceNo: b.invoiceNo || `INV-${b.id}`,
        party: b.guestName || b.guest || '—',
        source: 'Room',
        taxable,
        cgst: Math.round(tax / 2),
        sgst: tax - Math.round(tax / 2),
        total,
      };
    }),
    ...orders.filter((o) => inRange(orderDate(o), from, to)).map((o) => {
      const total = Number(o.total || 0);
      const taxable = Math.round(total / 1.18);
      const tax = total - taxable;
      return {
        id: o.id,
        date: orderDate(o),
        invoiceNo: `POS-${o.id}`,
        party: o.guestOrRoom || 'Restaurant',
        source: 'POS',
        taxable,
        cgst: Math.round(tax / 2),
        sgst: tax - Math.round(tax / 2),
        total,
      };
    }),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const taxable = rows.reduce((s, r) => s + r.taxable, 0);
  const tax = rows.reduce((s, r) => s + r.cgst + r.sgst, 0);
  const total = rows.reduce((s, r) => s + r.total, 0);
  return { rows, totals: { taxable, tax, total } };
}

// For the Reports dashboard.
export function dashboardData() {
  const all = loadAll();
  const today = new Date();
  const from = isoDate(new Date(today.getFullYear(), today.getMonth(), 1));
  const to = isoDate(today);
  const rev = revenueReport(all, from, to);
  const occ = occupancyReport(all, from, to);
  const trend = datesBetween(isoDate(new Date(today.getTime() - 6 * 86400000)), to).map((d) => ({
    day: new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
    revenue: revenueReport(all, d, d).totals.total,
  }));
  const roomRevenue = rev.totals.room;
  return {
    period: { from, to },
    kpis: {
      totalRevenue: rev.totals.total,
      occupancyRate: occ.totals.occ,
      adr: occ.totals.roomNights ? Math.round(roomRevenue / occ.totals.roomNights) : 0,
      revPar: occ.totals.capacity ? Math.round(roomRevenue / occ.totals.capacity) : 0,
    },
    revenueTrend: trend,
    recent: [...all.rateLogs.map((l) => ({ ...l, type: 'Rate' })), ...all.inventoryLogs.map((l) => ({ ...l, type: 'Inventory' }))]
      .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5),
  };
}

export function toCsv(columns, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [columns.map((c) => esc(c.label)).join(','), ...rows.map((r) => columns.map((c) => esc(c.csv ? c.csv(r) : r[c.key])).join(','))].join('\n');
}

export function downloadCsv(filename, csv) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
