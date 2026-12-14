import { Hammer } from 'lucide-react';

export default function PlaceholderPage({ title, description = "This module is part of the LUX PMS architecture and will be fully implemented in a future phase." }) {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-slate-500 text-sm mt-1">{description}</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-lg shadow-card border border-slate-200 p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mb-4">
          <Hammer className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-2">{title} Module</h3>
        <p className="text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
          The frontend shell and routing architecture for this feature have been established. Business logic, forms, and database connections are pending future development phases.
        </p>
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600">
          Status: Architecture Ready
        </div>
      </div>
    </div>
  );
}
