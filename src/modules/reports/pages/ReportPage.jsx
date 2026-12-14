import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { isoDate, useActiveProperty } from '../../../store/pmsStore';
import { DataTable, Field, PageHeader, Panel, inputCls } from '../../../components/ui/FormKit';
import {
  bookingAnalytics, downloadCsv, gstReport, loadAll, logReport, occupancyReport, paymentReport, revenueReport, toCsv,
} from '../reportData';

const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
const when = (l) => (l.at ? new Date(l.at).toLocaleString('en-IN') : l.timestamp);

const Stat = ({ label, value }) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
    <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
  </div>
);

const REPORTS = {
  revenue: {
    title: 'Revenue Report', subtitle: 'Room bookings and POS sales by booking date.',
    build: (all, f, t) => {
      const r = revenueReport(all, f, t);
      return {
        stats: [['Room revenue', inr(r.totals.room)], ['POS revenue', inr(r.totals.pos)], ['Total', inr(r.totals.total)]],
        tables: [{ rows: r.rows, columns: [
          { key: 'date', label: 'Date' }, { key: 'source', label: 'Source' }, { key: 'ref', label: 'Reference' },
          { key: 'party', label: 'Guest / Room' }, { key: 'detail', label: 'Detail' }, { key: 'status', label: 'Payment' },
          { key: 'amount', label: 'Amount', className: 'text-right', render: (x) => inr(x.amount), csv: (x) => x.amount },
        ] }],
      };
    },
  },
  occupancy: {
    title: 'Occupancy Report', subtitle: 'Rooms sold per night against the rooms in Rooms List.',
    build: (all, f, t) => {
      const r = occupancyReport(all, f, t);
      return {
        stats: [['Room nights sold', r.totals.roomNights], ['Room nights available', r.totals.capacity], ['Occupancy', `${r.totals.occ}%`]],
        tables: [{ rows: r.rows, columns: [
          { key: 'date', label: 'Night' }, { key: 'total', label: 'Rooms', className: 'text-right' }, { key: 'occupied', label: 'Occupied', className: 'text-right' },
          { key: 'available', label: 'Available', className: 'text-right' }, { key: 'occ', label: 'Occupancy', className: 'text-right', render: (x) => `${x.occ}%` },
        ] }],
      };
    },
  },
  'inventory-logs': {
    title: 'Inventory Logs', subtitle: 'Changes to room categories, rooms and housekeeping status.',
    build: (all, f, t) => {
      const rows = logReport(all.inventoryLogs, f, t);
      return { stats: [['Changes', rows.length]], tables: [{ rows, columns: [{ key: 'at', label: 'When', render: when, csv: when }, { key: 'action', label: 'Action' }, { key: 'details', label: 'Details' }] }] };
    },
  },
  'rate-logs': {
    title: 'Rate Logs', subtitle: 'Changes to rate plans, seasons, rates, discounts and linked rates.',
    build: (all, f, t) => {
      const rows = logReport(all.rateLogs, f, t);
      return { stats: [['Changes', rows.length]], tables: [{ rows, columns: [{ key: 'at', label: 'When', render: when, csv: when }, { key: 'action', label: 'Action' }, { key: 'details', label: 'Details' }] }] };
    },
  },
  'booking-analytics': {
    title: 'Booking Analytics', subtitle: 'Bookings by channel, room type and status.',
    build: (all, f, t) => {
      const r = bookingAnalytics(all, f, t);
      const cols = (label) => [
        { key: 'key', label }, { key: 'bookings', label: 'Bookings', className: 'text-right' },
        { key: 'revenue', label: 'Revenue', className: 'text-right', render: (x) => inr(x.revenue), csv: (x) => x.revenue },
      ];
      return {
        stats: [['Bookings', r.total], ['Channels', r.byChannel.length]],
        tables: [
          { title: 'By channel', rows: r.byChannel, columns: cols('Channel') },
          { title: 'By room type', rows: r.byRoomType, columns: cols('Room type') },
          { title: 'By status', rows: r.byStatus, columns: cols('Status') },
        ],
      };
    },
  },
  administration: {
    title: 'Administration Report', subtitle: 'Staff actions recorded in Activity Logs.',
    build: (all, f, t) => {
      const rows = logReport(all.activityLogs, f, t);
      const users = new Set(rows.map((r) => r.user)).size;
      return {
        stats: [['Actions', rows.length], ['Users', users]],
        tables: [{ rows, columns: [{ key: 'timestamp', label: 'When' }, { key: 'user', label: 'User' }, { key: 'module', label: 'Module' }, { key: 'action', label: 'Action' }, { key: 'details', label: 'Details' }] }],
      };
    },
  },
  payment: {
    title: 'Payment Report', subtitle: 'Payment status of room bookings and POS orders.',
    build: (all, f, t) => {
      const r = paymentReport(all, f, t);
      return {
        stats: [['Collected', inr(r.totals.paid)], ['Pending / on room', inr(r.totals.pending)], ['Total billed', inr(r.totals.total)]],
        tables: [{ rows: r.rows, columns: [
          { key: 'date', label: 'Date' }, { key: 'kind', label: 'Type' }, { key: 'ref', label: 'Reference' }, { key: 'party', label: 'Guest / Room' },
          { key: 'status', label: 'Status' }, { key: 'amount', label: 'Amount', className: 'text-right', render: (x) => inr(x.amount), csv: (x) => x.amount },
        ] }],
      };
    },
  },
  gst: {
    title: 'GST Report', subtitle: 'Taxable value, CGST, SGST, and gross totals for rooms and POS.',
    build: (all, f, t) => {
      const r = gstReport(all, f, t);
      return {
        stats: [['Taxable value', inr(r.totals.taxable)], ['Total GST', inr(r.totals.tax)], ['Grand total', inr(r.totals.total)]],
        tables: [{ rows: r.rows, columns: [
          { key: 'date', label: 'Date' }, { key: 'invoiceNo', label: 'Invoice No' }, { key: 'source', label: 'Source' }, { key: 'party', label: 'Guest / Room' },
          { key: 'taxable', label: 'Taxable', className: 'text-right', render: (x) => inr(x.taxable), csv: (x) => x.taxable },
          { key: 'cgst', label: 'CGST', className: 'text-right', render: (x) => inr(x.cgst), csv: (x) => x.cgst },
          { key: 'sgst', label: 'SGST', className: 'text-right', render: (x) => inr(x.sgst), csv: (x) => x.sgst },
          { key: 'total', label: 'Total', className: 'text-right', render: (x) => inr(x.total), csv: (x) => x.total },
        ] }],
      };
    },
  },
};

export const REPORT_KINDS = Object.keys(REPORTS);

export default function ReportPage({ kind }) {
  const { property, propertyId } = useActiveProperty();
  const def = REPORTS[kind];
  const today = new Date();
  const [from, setFrom] = useState(isoDate(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [to, setTo] = useState(isoDate(today));
  const report = useMemo(() => (from <= to ? def.build(loadAll(), from, to) : null), [def, from, to, propertyId]);

  const slug = (property?.code || property?.name || 'hotel').toLowerCase().replace(/\s+/g, '-');
  const exportCsv = () => report.tables.forEach((t, i) =>
    downloadCsv(`${slug}-${kind}${t.title ? `-${t.title.replace(/\s+/g, '-')}` : ''}-${from}-to-${to}.csv`.toLowerCase(), toCsv(t.columns, t.rows), i));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title={`${property?.name || 'Hotel'} – ${def.title}`}
        subtitle={def.subtitle}
        actions={
          <button onClick={exportCsv} disabled={!report} className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </button>
        }
      />
      <div className="flex flex-wrap gap-4 items-end">
        <Field label="From"><input type="date" className={inputCls} value={from} onChange={(e) => e.target.value && setFrom(e.target.value)} /></Field>
        <Field label="To"><input type="date" className={inputCls} value={to} onChange={(e) => e.target.value && setTo(e.target.value)} /></Field>
        {!report && <p className="text-sm text-rose-600 pb-2">The start date must be on or before the end date.</p>}
      </div>
      {report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {report.stats.map(([l, v]) => <Stat key={l} label={l} value={v} />)}
          </div>
          {report.tables.map((t, i) => (
            <Panel key={i} title={t.title || 'Details'}>
              <DataTable columns={t.columns} rows={t.rows} empty="No records in this period." />
            </Panel>
          ))}
        </>
      )}
    </div>
  );
}
