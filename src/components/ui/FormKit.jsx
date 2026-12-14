// Small form/table helpers shared by the rate-management pages.
import { cloneElement, isValidElement, useId } from 'react';

export const inputCls = 'w-full border border-slate-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#000082]/20 focus:border-[#000082] bg-white';

// Links the label to a single input/select/textarea child so screen readers announce it.
export function Field({ label, children, className = '', hint, labelClassName = 'block text-xs font-bold text-slate-700 mb-1' }) {
  const autoId = useId();
  const single = isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type);
  const id = single ? children.props.id || autoId : undefined;
  return (
    <div className={className} role={single ? undefined : 'group'} aria-labelledby={single ? undefined : `${autoId}-l`}>
      <label id={`${autoId}-l`} htmlFor={id} className={labelClassName}>{label}</label>
      {single ? cloneElement(children, { id }) : children}
      {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

export const Panel = ({ title, actions, children }) => (
  <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
    {title && (
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">{title}</h2>
        {actions}
      </div>
    )}
    {children}
  </div>
);

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
    {actions}
  </div>
);

export function DataTable({ columns, rows, empty = 'Nothing here yet.' }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm text-left">
        <thead className="bg-white border-b border-slate-200">
          <tr>
            {columns.map((c) => <th key={c.key} className={`px-4 py-3 text-xs font-bold text-slate-700 whitespace-nowrap ${c.className || ''}`}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">{empty}</td></tr>}
          {rows.map((r, i) => (
            <tr key={r.id || i} className="hover:bg-slate-50">
              {columns.map((c) => <td key={c.key} className={`px-4 py-3 text-slate-700 ${c.className || ''}`}>{c.render ? c.render(r, i) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WeekdayPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {WEEKDAYS.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onChange({ ...value, [d]: !value[d] })}
          aria-pressed={!!value[d]}
          className={`px-2.5 py-1 rounded text-xs font-bold border ${value[d] ? 'bg-[#000082] text-white border-[#000082]' : 'bg-white text-slate-500 border-slate-300'}`}
        >
          {d}
        </button>
      ))}
    </div>
  );
}

export const allWeekdays = () => Object.fromEntries(WEEKDAYS.map((d) => [d, true]));
export const weekdaysText = (days = {}) => {
  const on = WEEKDAYS.filter((d) => days[d]);
  return on.length === 7 ? 'All days' : on.join(', ') || 'None';
};
